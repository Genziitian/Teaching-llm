import 'dart:ui';
import 'dart:io';
import 'dart:typed_data';

import 'package:shared_preferences/shared_preferences.dart';
import 'package:teaching_llm/features/live/lesson_studio_pack.dart';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:teaching_llm/core/api/api_client.dart';
import 'package:teaching_llm/core/auth/auth_providers.dart';
import 'package:teaching_llm/core/auth/token_storage.dart';
import 'package:teaching_llm/features/live/lesson_studio_board.dart';
import 'package:teaching_llm/features/live/lesson_studio_page.dart';

class _Token extends TokenStorage {
  @override
  Future<String?> userId() async => 'student';
}

class _ReadyPack extends LessonStudioPack {
  _ReadyPack({this.ready = true});
  bool ready;
  @override
  Future<bool> available() async => ready;
  @override
  Future<void> install(
    ApiClient api,
    String room,
    ProgressCallback progress,
    CancelToken cancel,
  ) async {
    ready = true;
  }

  @override
  Future<Uint8List> page(int n) async =>
      File('../classroom/week3/$n.webp').readAsBytesSync();
}

class _ClassroomApi extends ApiClient {
  _ClassroomApi({this.teacher = false});
  final bool teacher;
  Uint8List? bytes;
  int byteReads = 0;
  final paths = <String>[];
  @override
  Future<Response<List<int>>> getBytes(
    String path, {
    Map<String, dynamic>? query,
    ProgressCallback? progress,
    CancelToken? cancelToken,
  }) async {
    byteReads++;
    return Response(
      requestOptions: RequestOptions(path: path),
      data: bytes,
    );
  }

  final sent = <StudioJson>[];
  final room = <String, dynamic>{
    'code': 'ABCD12345678',
    'me': 'student',
    'page': 9,
    'mode': 'Whiteboard',
    'teacher': false,
    'version': 1,
    'quiz': {'id': 'q1', 'prompt': 'What is the vertex?', 'closed': false},
    'doubts': [],
    'pens': {},
    'ink': {},
    'stars': [],
    'members': {'s1': 'Asha'},
    'graph': {'a': 1, 'h': 0, 'k': 0},
    'step': 0,
  };
  @override
  Future<Response<T>> post<T>(String path, {Object? body}) async {
    paths.add(path);
    final a = Map<String, dynamic>.from(body! as Map);
    sent.add(a);
    room['version']++;
    final board = "${room['mode']}-${room['page']}";
    if (a['type'] == 'create') {
      room['teacher'] = true;
      room['me'] = 'teacher';
      room['quiz'] = null;
      room['doubts'] = [
        {
          'id': 'd1',
          'name': 'Asha',
          'page': 9,
          'text': 'Why square?',
          'reply': '',
          'votes': [],
        },
      ];
    }
    if (a['type'] == 'navigate') {
      room['page'] = a['page'];
      room['mode'] = a['mode'];
    }
    if (a['type'] == 'graph') {
      room['graph'] = {
        for (final k in ['a', 'h', 'k']) k: a[k],
      };
    }
    if (a['type'] == 'step') room['step'] = a['step'];
    if (a['type'] == 'grant') room['pens'][a['id']] = a['allow'];
    if (a['type'] == 'ask') {
      room['quiz'] = {
        'id': 'q2',
        'prompt': a['text'],
        'closed': false,
        'answers': {'s1': '4'},
      };
    }
    if (a['type'] == 'close') room['quiz']['closed'] = true;
    if (a['type'] == 'reply') room['doubts'].first['reply'] = a['text'];
    if (a['type'] == 'stroke') {
      (room['ink'][board] ??= []).add({...a, 'by': room['me']});
    }
    if (a['type'] == 'erase') {
      room['ink'][board].removeWhere((s) => s['id'] == a['id']);
    }
    if (a['type'] == 'answer') room['quiz']['mine'] = a['text'];
    if (a['type'] == 'doubt') {
      room['doubts'].add({
        'id': 'd1',
        'page': a['page'],
        'name': 'Student',
        'text': a['text'],
        'reply': '',
        'votes': [],
      });
    }
    return _response<T>(path);
  }

  Response<T> _response<T>(String path) => Response<T>(
    requestOptions: RequestOptions(path: path),
    data: Map<String, dynamic>.of(room) as T,
  );
  @override
  Future<Response<T>> get<T>(String path, {Map<String, dynamic>? query}) async {
    if (!path.contains('?')) {
      return Response<T>(
        requestOptions: RequestOptions(path: path),
        data: (path.endsWith('.json') ? [] : {'canTeach': teacher}) as T,
      );
    }
    return _response<T>(path);
  }
}

void main() {
  setUp(
    () => SharedPreferences.setMockInitialValues({
      'lesson-studio-edition:${LessonStudioPack.expectedHash}:student': true,
    }),
  );
  test(
    'week pack rejects corruption and reuses all 166 pages after restart',
    () async {
      final dir = await Directory.systemTemp.createTemp('studio-pack-test');
      addTearDown(() => dir.delete(recursive: true));
      final api = _ClassroomApi()..bytes = Uint8List.fromList([1, 2, 3]);
      final pack = LessonStudioPack(directory: dir);
      expect(await pack.available(), false);
      await expectLater(
        pack.install(api, 'room', (_, _) {}, CancelToken()),
        throwsFormatException,
      );
      expect(await pack.available(), false);
      api.bytes = await File('../classroom/week3/slides-v1.pack').readAsBytes();
      await pack.install(api, 'room', (_, _) {}, CancelToken());
      final reopened = LessonStudioPack(directory: dir);
      expect(await reopened.available(), true);
      for (var i = 1; i <= 166; i++) {
        expect(
          await reopened.page(i),
          await File('../classroom/week3/$i.webp').readAsBytes(),
        );
      }
    },
  );
  test(
    'first-view slide cache reads again from disk and separates accounts',
    () async {
      final dir = await Directory.systemTemp.createTemp('studio-pages');
      addTearDown(() => dir.delete(recursive: true));
      final api = _ClassroomApi()
        ..bytes = await File('../classroom/week3/9.webp').readAsBytes();
      await LessonStudioPack(directory: dir).onlinePage(api, 'room', 'a', 9);
      final next = LessonStudioPack(directory: dir);
      expect(await next.onlinePage(api, 'room', 'a', 9), api.bytes);
      expect(api.byteReads, 1);
      await next.onlinePage(api, 'room', 'b', 9);
      expect(api.byteReads, 2);
    },
  );
  test(
    'a saved edition is gated separately for each account on a shared tablet',
    () async {
      final pack = _ReadyPack();
      expect(await pack.savedFor('student'), true);
      expect(await pack.savedFor('other-student'), false);
      expect(await pack.savedFor(null), false);
      await pack.grantEdition('other-student');
      expect(await pack.savedFor('other-student'), true);
    },
  );
  testWidgets(
    'saved week opens independently and restores a private page note',
    (tester) async {
      final api = _ClassroomApi();
      Widget app() => ProviderScope(
        overrides: [
          apiClientProvider.overrideWithValue(api),
          studioPackProvider.overrideWithValue(_ReadyPack()),
          tokenStorageProvider.overrideWithValue(_Token()),
        ],
        child: const MaterialApp(home: LessonStudioPage()),
      );
      await tester.pumpWidget(app());
      await tester.pumpAndSettle();
      await tester.tap(find.text('Open saved week'));
      await tester.pumpAndSettle();
      await tester.tap(find.byTooltip('Next saved page'));
      await tester.pumpAndSettle();
      await tester.enterText(
        find.widgetWithText(TextField, 'Private page notes'),
        'Use symmetry',
      );
      await tester.pumpAndSettle();
      await tester.pumpWidget(const SizedBox());
      await tester.pumpWidget(app());
      await tester.pumpAndSettle();
      await tester.tap(find.text('Open saved week'));
      await tester.pumpAndSettle();
      expect(find.text('Use symmetry'), findsOneWidget);
      expect(find.text('Page 2').first, findsOneWidget);
      expect(api.byteReads, 0);
      expect(api.sent, isEmpty);
      await tester.pumpWidget(const SizedBox());
    },
  );
  testWidgets(
    'student joins, answers a live question and asks a page-linked doubt',
    (tester) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(430, 1100);
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      final api = _ClassroomApi();
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            apiClientProvider.overrideWithValue(api),
            studioPackProvider.overrideWithValue(_ReadyPack()),
          ],
          child: const MaterialApp(home: LessonStudioPage()),
        ),
      );
      await tester.enterText(find.byType(TextField), 'abcd12345678');
      await tester.tap(find.text('Join class'));
      await tester.pumpAndSettle();
      expect(find.text('Following the teacher’s board'), findsOneWidget);
      final answer = find.widgetWithText(TextField, 'Your answer');
      await tester.ensureVisible(answer);
      await tester.enterText(answer, '(2, 4)');
      await tester.ensureVisible(find.text('Submit answer'));
      await tester.tap(find.text('Submit answer'));
      await tester.pumpAndSettle();
      expect(api.sent.last, containsPair('id', 'q1'));
      expect(api.sent.last['text'], '(2, 4)');
      final doubt = find.widgetWithText(TextField, 'Doubt about page 9');
      await tester.ensureVisible(doubt);
      await tester.enterText(doubt, 'Why is x = 2?');
      await tester.ensureVisible(find.text('Raise doubt'));
      await tester.tap(find.text('Raise doubt'));
      await tester.pumpAndSettle();
      expect(api.sent.last['page'], 9);
      expect(api.sent.last['type'], 'doubt');
      expect(api.sent.last['text'], 'Why is x = 2?');
      expect(api.sent.last['clientRequestId'], isNotEmpty);
      await tester.pumpWidget(const SizedBox.shrink());
    },
  );
  testWidgets(
    'student can participate using activity-only requests then open shared board',
    (tester) async {
      final api = _ClassroomApi(), store = _ReadyPack(ready: false);
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            apiClientProvider.overrideWithValue(api),
            studioPackProvider.overrideWithValue(store),
          ],
          child: const MaterialApp(home: LessonStudioPage()),
        ),
      );
      await tester.pumpAndSettle();
      await tester.tap(find.text('Questions and doubts only'));
      await tester.enterText(find.byType(TextField), 'ABCD12345678');
      await tester.tap(find.text('Join class'));
      await tester.pumpAndSettle();
      expect(api.paths.last, contains('view=activity'));
      expect(find.byType(LessonStudioBoard), findsNothing);
      await tester.enterText(
        find.widgetWithText(TextField, 'Your answer'),
        '4',
      );
      await tester.tap(find.text('Submit answer'));
      await tester.pumpAndSettle();
      expect(api.paths.last, contains('view=activity'));
      expect(api.byteReads, 0);
      await tester.ensureVisible(find.text('Open shared board'));
      await tester.tap(find.text('Open shared board'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Join now'));
      await tester.pumpAndSettle();
      expect(find.byType(LessonStudioBoard), findsOneWidget);
      expect(store.ready, false);
      await tester.tap(find.text('Save whole week'));
      await tester.pumpAndSettle();
      expect(store.ready, true);
      await tester.pumpWidget(const SizedBox());
    },
  );
  testWidgets(
    'teacher installs notes and runs class, graph, demonstration and pen tools on tablet',
    (tester) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(1150, 1000);
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      final api = _ClassroomApi(teacher: true);
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            apiClientProvider.overrideWithValue(api),
            studioPackProvider.overrideWithValue(_ReadyPack(ready: false)),
          ],
          child: const MaterialApp(home: LessonStudioPage()),
        ),
      );
      Future<void> tap(Finder f) async {
        await tester.ensureVisible(f.first);
        await tester.tap(f.first);
        await tester.pumpAndSettle();
      }

      await tester.pumpAndSettle();
      await tap(find.text('Start a class'));
      expect(find.byType(LessonStudioBoard), findsNothing);
      await tap(find.text('Save whole week'));
      expect(find.byType(LessonStudioBoard), findsOneWidget);
      await tap(find.byTooltip('Next page'));
      expect(api.room['page'], 10);
      await tap(find.text('Graph'));
      final slider = find.byKey(const ValueKey('graph-h'));
      await tester.drag(slider, const Offset(65, 0));
      await tester.pumpAndSettle();
      expect(api.sent.where((a) => a['type'] == 'graph'), isNotEmpty);
      await tap(find.text('Area model'));
      await tap(find.byTooltip('Next step'));
      expect(api.room['step'], 1);
      await tap(find.text('Play demonstration'));
      await tester.pump(const Duration(milliseconds: 1650));
      await tester.pump();
      expect(api.room['step'], 2);
      await tap(find.text('Pause'));
      await tap(find.text('Whiteboard'));
      await tap(find.byTooltip('Pencil'));
      await tap(find.byTooltip('Ink colour'));
      await tester.enterText(
        find.widgetWithText(TextField, 'Hex colour'),
        '#123456',
      );
      await tap(find.text('Use colour'));
      await tap(find.byTooltip('Stroke width'));
      await tap(
        find.ancestor(
          of: find.text('8 px'),
          matching: find.byType(CheckedPopupMenuItem<double>),
        ),
      );
      final center = tester.getCenter(find.byType(LessonStudioBoard));
      final g = await tester.startGesture(
        center,
        kind: PointerDeviceKind.stylus,
      );
      await g.moveBy(const Offset(28, 15));
      await g.up();
      await tester.pumpAndSettle();
      final line = api.sent.last;
      expect(line['tool'], 'Pencil');
      expect(line['color'], '#123456');
      expect(line['width'], 8);
      await tap(find.byTooltip('Undo my stroke'));
      expect(api.sent.last['type'], 'erase');
      await tap(find.byTooltip('Redo my stroke'));
      expect(api.sent.last['id'], line['id']);
      await tap(find.byTooltip('Eraser'));
      await tester.tapAt(center);
      await tester.pumpAndSettle();
      expect(api.sent.last['type'], 'erase');
      await tap(find.text('Allow writing'));
      expect(api.room['pens']['s1'], true);
      await tap(find.text('Allow writing'));
      expect(api.room['pens']['s1'], false);
      await tester.enterText(
        find.widgetWithText(TextField, 'Question for the class'),
        'Find k',
      );
      await tap(find.text('Ask class'));
      expect(api.room['quiz']['prompt'], 'Find k');
      await tap(find.text('Close question'));
      expect(api.room['quiz']['closed'], true);
      await tap(find.text('Reply'));
      await tester.enterText(
        find.byType(TextFormField),
        'Complete the square.',
      );
      await tap(find.text('Send reply'));
      expect(api.room['doubts'].first['reply'], 'Complete the square.');
      await tester.pumpWidget(const SizedBox.shrink());
    },
  );
  testWidgets(
    'stylus obeys grants, captures each drawing tool and cancels on revocation',
    (tester) async {
      final strokes = <StudioJson>[];
      Future<void> show(bool allowed, String tool) async {
        await tester.pumpWidget(
          MaterialApp(
            home: Center(
              child: SizedBox(
                width: 400,
                child: LessonStudioBoard(
                  key: const ValueKey('board'),
                  room: {
                    'mode': 'Whiteboard',
                    'page': 9,
                    'teacher': false,
                    'me': 's',
                    'pens': {'s': allowed},
                    'ink': {},
                  },
                  slide: null,
                  tool: tool,
                  onStroke: (s) async {
                    strokes.add(s);
                  },
                ),
              ),
            ),
          ),
        );
      }

      Future<TestGesture> drawStart() async {
        final center = tester.getCenter(find.byType(LessonStudioBoard));
        final g = await tester.startGesture(
          center,
          kind: PointerDeviceKind.stylus,
        );
        await g.moveBy(const Offset(40, 20));
        return g;
      }

      await show(false, 'Pen');
      await (await drawStart()).up();
      expect(strokes, isEmpty);
      for (final tool in ['Pen', 'Highlighter', 'Line']) {
        await show(true, tool);
        await (await drawStart()).up();
        expect(strokes.last['tool'], tool);
        expect(
          strokes.last['points'].first,
          everyElement(closeTo(0.5, 0.00001)),
        );
      }
      await show(true, 'Pen');
      final gesture = await drawStart();
      await show(false, 'Pen');
      await gesture.up();
      expect(strokes.length, 3);
    },
  );
}
