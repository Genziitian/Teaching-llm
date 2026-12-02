import 'dart:async';
import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import 'lesson_studio_pack.dart';
import 'lesson_studio_reader.dart';

import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/auth/auth_providers.dart';
import 'lesson_studio_board.dart';
import 'lesson_studio_teacher.dart';
import 'lesson_studio_palette.dart';

class LessonStudioPage extends ConsumerStatefulWidget {
  const LessonStudioPage({super.key});
  @override
  ConsumerState<LessonStudioPage> createState() => _StudioState();
}

class _StudioState extends ConsumerState<LessonStudioPage>
    with WidgetsBindingObserver {
  final _code = TextEditingController(),
      _answer = TextEditingController(),
      _doubt = TextEditingController();
  StudioJson? _room, _previewGraph;
  bool _joinNow = false, _activity = false;
  bool get _ready => _installed || _joinNow;
  bool _installed = false,
      _checking = true,
      _downloading = false,
      _paused = false;
  double _progress = 0;
  int _sending = 0;
  final _downloadCancel = CancelToken();
  final _retryInk = <StudioJson>[];
  final _requestIds = <String, String>{};
  final _replyDrafts = <String, String>{};
  SharedPreferences? _prefs;
  String? _lastRoom;
  Future<void> _rememberedRoom() async {
    try {
      final id = await ref.read(tokenStorageProvider).userId();
      if (id == null) return;
      final prefs = await SharedPreferences.getInstance();
      final code = prefs.getString('studio-last-room:$id');
      if (mounted) setState(() => _lastRoom = code);
    } catch (_) {}
  }

  String get _draftKey =>
      'lesson-studio-drafts:${_room?['me']}:${_room?['code']}';
  bool _restoring = true;
  Future<void> _restoreDrafts() async {
    try {
      _prefs = await SharedPreferences.getInstance();
      if (!mounted) return;
      await _prefs!.setString(
        'studio-last-room:${_room!['me']}',
        _room!['code'],
      );
      final saved = _prefs?.getString(_draftKey);
      if (!mounted) return;
      if (saved != null) {
        final d = jsonDecode(saved);
        if (d['questionId'] == _room?['quiz']?['id']) {
          _answer.text = d['text'] ?? '';
        }
        _doubt.text = d['doubt'] ?? '';
        _replyDrafts.addAll(Map<String, String>.from(d['replies'] ?? {}));
        _requestIds.addAll(Map<String, String>.from(d['ids'] ?? {}));
        _retryInk.addAll(List<StudioJson>.from(d['ink'] ?? []));
      }
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Device drafts could not be restored.');
      }
    } finally {
      _restoring = false;
    }
  }

  Future<void> _saveDrafts() async {
    if (_restoring || _room == null) return;
    await _prefs?.setString(
      _draftKey,
      jsonEncode({
        'questionId': _room?['quiz']?['id'],
        'text': _answer.text,
        'doubt': _doubt.text,
        'ids': _requestIds,
        'replies': _replyDrafts,
        'ink': _retryInk,
      }),
    );
  }

  Future<void> _prepare() async {
    await _restoreDrafts();
    try {
      final found = await ref.read(studioPackProvider).savedFor(_room!['me']);
      if (mounted) {
        setState(() {
          _installed = found;
          _checking = false;
        });
        _accept(_room!);
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _error = 'Device storage is unavailable.';
          _checking = false;
        });
      }
    }
  }

  Future<void> _install() async {
    if (_downloading) return;
    setState(() {
      _downloading = true;
      _progress = 0;
      _error = '';
    });
    try {
      await ref.read(studioPackProvider).install(
        ref.read(apiClientProvider),
        _room!['code'],
        (bytes, total) {
          if (mounted) {
            setState(
              () => _progress = (bytes / LessonStudioPack.expectedBytes).clamp(
                0.0,
                1.0,
              ),
            );
          }
        },
        _downloadCancel,
      );
      if (!mounted) return;
      await ref.read(studioPackProvider).grantEdition(_room!['me']);
      if (mounted) {
        setState(() => _installed = true);
        _accept(_room!);
      }
    } catch (_) {
      if (mounted) {
        setState(
          () => _error =
              'Download incomplete. Retry to install the verified notes.',
        );
      }
    } finally {
      if (mounted) setState(() => _downloading = false);
    }
  }

  bool _canTeach = false, _penOnly = false, _focus = false;
  final _widths = {
    'Pen': 4.0,
    'Pencil': 2.0,
    'Highlighter': 23.0,
    'Line': 4.0,
    'Eraser': 12.0,
  };
  final _colors = {
    'Pen': '#155a9a',
    'Pencil': '#263238',
    'Highlighter': '#db9d12',
    'Line': '#187d64',
    'Eraser': '#263238',
  };
  final _redo = <String, List<StudioJson>>{};
  List<String> _titles = [];
  Future<void> _checkSavedWeek() async {
    try {
      final id = await ref.read(tokenStorageProvider).userId();
      if (!mounted) return;
      final yes = await ref.read(studioPackProvider).savedFor(id);
      if (mounted && _room == null) setState(() => _installed = yes);
    } catch (_) {}
  }

  Future<void> _checkRole() async {
    try {
      final info = await ref
          .read(apiClientProvider)
          .get<StudioJson>('/api/lesson-studio');
      if (mounted) setState(() => _canTeach = info.data?['canTeach'] == true);
    } catch (_) {
      if (mounted) setState(() => _error = 'Could not check classroom access.');
    }
  }

  Future<void> _loadTitles() async {
    try {
      final res = await ref
          .read(apiClientProvider)
          .get<List<dynamic>>('/lesson-studio-ui/pages.json');
      if (mounted) {
        setState(
          () => _titles = [for (final p in res.data!) p['title'] as String],
        );
      }
    } catch (_) {
      /* The numbered page picker works without the optional index. */
    }
  }

  String _error = '', _tool = 'Pen';
  String? _slideKey;
  Uint8List? _slide;
  Timer? _poll;
  bool _polling = false, _busy = false;
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _answer.addListener(_saveDrafts);
    _doubt.addListener(_saveDrafts);
    _checkRole();
    _checkSavedWeek();
    _rememberedRoom();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    _paused = state != AppLifecycleState.resumed;
    if (!_paused && _room != null) {
      _startPolling();
    } else {
      _poll?.cancel();
    }
  }

  void _startPolling() {
    _poll?.cancel();
    if (!_paused) _poll = Timer(const Duration(milliseconds: 250), _refresh);
  }

  String get _roomUrl =>
      '/api/lesson-studio?room=${Uri.encodeQueryComponent(_room?['code'] ?? _code.text.trim().toUpperCase())}';
  String get _endpoint => _roomUrl + (_activity ? '&view=activity' : '');
  bool _changingView = false;
  Future<void> _showBoard() async {
    if (_busy) return;
    setState(() {
      _busy = true;
      _changingView = true;
    });
    try {
      final res = await ref.read(apiClientProvider).get<StudioJson>(_roomUrl);
      if (!mounted) return;
      setState(() => _activity = false);
      _accept(res.data!);
    } catch (_) {
      if (mounted) setState(() => _error = 'Could not open the shared board.');
    } finally {
      if (mounted) {
        setState(() {
          _busy = false;
          _changingView = false;
        });
      }
    }
  }

  void _accept(StudioJson next) {
    if (!mounted || (_room != null && next['version'] < _room!['version'])) {
      return;
    }
    if (_room?['quiz']?['id'] != next['quiz']?['id']) _answer.clear();
    final entering = _room == null;
    if (entering && next['teacher'] == true) _loadTitles();
    if (_room?['mode'] != next['mode'] || _room?['page'] != next['page']) {
      _previewGraph = null;
    }
    setState(() {
      _room = next;
      _error = '';
    });
    if (entering) _prepare();
    final slideKey = !_activity && _ready && next['mode'] == 'Notes'
        ? "${next['code']}:${next['page']}"
        : null;
    if (slideKey != _slideKey) {
      _slideKey = slideKey;
      _slide = null;
      if (slideKey != null) _loadSlide(slideKey);
    }
  }

  Future<void> _loadSlide(String key) async {
    try {
      final room = _room!;
      final pack = ref.read(studioPackProvider);
      final bytes = _installed
          ? await pack.page(room['page'])
          : await pack.onlinePage(
              ref.read(apiClientProvider),
              room['code'],
              room['me'],
              room['page'],
            );
      if (mounted && key == _slideKey) setState(() => _slide = bytes);
    } catch (_) {
      if (mounted && key == _slideKey) {
        setState(() {
          _error = 'Could not read this page.';
          _installed = false;
          _slideKey = null;
        });
      }
    }
  }

  Future<void> _refresh() async {
    if (_polling || _room == null) return;
    _polling = true;
    try {
      final base = _room!['version'], activityAtRequest = _activity;
      final res = await ref
          .read(apiClientProvider)
          .get<StudioJson>("$_endpoint&version=$base&updates=1&wait=15");
      if (!mounted ||
          _changingView ||
          activityAtRequest != _activity ||
          res.statusCode == 204 ||
          res.data == null) {
        return;
      }
      final data = res.data!;
      if (data.containsKey('baseVersion')) {
        if (_room!['version'] != data['baseVersion']) return;
        final ink = Map<String, dynamic>.from(_room!['ink'] ?? {});
        for (final entry in (data['inkChanges'] as Map? ?? {}).entries) {
          final change = entry.value,
              removed = Set<String>.from(change['removed'] ?? []);
          ink[entry.key] = [
            for (final s in ink[entry.key] ?? [])
              if (!removed.contains(s['id'])) s,
            ...?change['added'],
          ];
        }
        _accept({
          ..._room!,
          ...?data['changes'],
          'ink': ink,
          'version': data['version'],
        });
      } else if (data['version'] != _room!['version']) {
        _accept(data);
      }
    } catch (_) {
      if (mounted) setState(() => _error = 'Reconnecting to class…');
    } finally {
      _polling = false;
      if (mounted && !_paused) {
        _poll = Timer(
          Duration(
            milliseconds: _error.startsWith("Reconnecting") ? 2000 : 250,
          ),
          _refresh,
        );
      }
    }
  }

  Future<bool> _send(StudioJson action) async {
    if (_busy && action['type'] != 'stroke') return false;
    final locksForm = action['type'] != 'stroke';
    setState(() {
      _sending++;
      if (locksForm) _busy = true;
    });
    final idempotent = action['type'] == 'ask' || action['type'] == 'doubt';
    final signature = idempotent
        ? jsonEncode([action['type'], action['page'], action['text']])
        : '';
    if (idempotent) {
      action = {
        ...action,
        'clientRequestId': _requestIds.putIfAbsent(
          signature,
          () => 'native-${DateTime.now().microsecondsSinceEpoch}',
        ),
      };
      await _saveDrafts();
    }
    try {
      final res = await ref
          .read(apiClientProvider)
          .post<StudioJson>(_endpoint, body: action);
      if (!mounted) return false;
      _accept(res.data!);
      if (idempotent) {
        _requestIds.remove(signature);
        await _saveDrafts();
      }
      if (action['type'] == 'join' || action['type'] == 'create') {
        _startPolling();
      }
      return true;
    } catch (e) {
      if (mounted) {
        setState(
          () => _error = e is DioException
              ? (e.message ?? 'Request failed')
              : 'Class unavailable',
        );
      }
      return false;
    } finally {
      if (mounted) {
        setState(() {
          _sending--;
          if (locksForm) _busy = false;
        });
      }
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _poll?.cancel();
    _downloadCancel.cancel();
    _code.dispose();
    _answer.dispose();
    _doubt.dispose();
    super.dispose();
  }

  Future<void> _ink(StudioJson action) async {
    final board = '${action['mode']}-${action['page']}';
    final strokes = (_room!['ink'][board] as List? ?? []);
    final own = strokes.where(
      (s) => s['id'] == action['id'] && s['by'] == _room!['me'],
    );
    final erased = action['type'] == 'erase' && own.isNotEmpty
        ? Map<String, dynamic>.from(own.first)
        : null;
    setState(() => _retryInk.add(action));
    await _saveDrafts();
    if (!mounted) return;
    if (await _send(action) && mounted) {
      setState(() {
        if (erased != null) {
          (_redo[board] ??= []).add(erased);
        } else if (action['type'] == 'stroke') {
          _redo.remove(board);
        }
        _retryInk.remove(action);
      });
      await _saveDrafts();
    }
  }

  Future<void> _reply(StudioJson d) async {
    final value = await showDialog<String>(
      context: context,
      builder: (context) {
        var text = _replyDrafts[d['id']] ?? d['reply'] as String;
        return AlertDialog(
          title: const Text('Reply to doubt'),
          content: TextFormField(
            initialValue: text,
            autofocus: true,
            maxLength: 500,
            decoration: InputDecoration(labelText: d['text']),
            onChanged: (v) {
              text = v;
              _replyDrafts[d['id']] = v;
              _saveDrafts();
            },
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, text.trim()),
              child: const Text('Send reply'),
            ),
          ],
        );
      },
    );
    if (value != null &&
        value.isNotEmpty &&
        mounted &&
        await _send({'type': 'reply', 'id': d['id'], 'text': value})) {
      _replyDrafts.remove(d['id']);
      await _saveDrafts();
    }
  }

  Widget _board(StudioJson r) {
    final canWrite = r['teacher'] == true || r['pens'][r['me']] == true;
    final key = "${r['mode']}-${r['page']}";
    final ink = (r['ink'][key] as List?) ?? [];
    final pending = _retryInk.where(
      (a) => a['page'] == r['page'] && a['mode'] == r['mode'],
    );
    final hidden = {
      for (final a in pending)
        if (a['type'] == 'erase') a['id'],
    };
    final rendered = [
      for (final s in ink)
        if (!hidden.contains(s['id'])) s,
      for (final a in pending)
        if (a['type'] == 'stroke' && !ink.any((s) => s['id'] == a['id']))
          {...a, 'by': r['me']},
    ];
    final paintedRoom = {
      ...r,
      'ink': {...r['ink'], key: rendered},
      if (_previewGraph != null) 'graph': _previewGraph,
    };
    final mine = ink.where((s) => s['by'] == r['me']);
    final redo = _redo[key] ?? [];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (r['teacher'] == true)
          StudioLessonNavigation(
            room: r,
            send: _send,
            pageTitles: _titles,
            previewGraph: (g) => setState(() => _previewGraph = g),
          ),
        const SizedBox(height: 8),
        if (canWrite)
          StudioPalette(
            tool: _tool,
            color: _colors[_tool]!,
            width: _widths[_tool]!,
            penOnly: _penOnly,
            onTool: (v) => setState(() => _tool = v),
            onColor: (v) => setState(() => _colors[_tool] = v),
            onWidth: (v) => setState(() => _widths[_tool] = v),
            onPenOnly: (v) => setState(() => _penOnly = v),
            undo: mine.isEmpty || _busy
                ? null
                : () => _ink({
                    'type': 'erase',
                    'mode': r['mode'],
                    'page': r['page'],
                    'id': mine.last['id'],
                  }),
            redo: redo.isEmpty || _busy
                ? null
                : () async {
                    if (await _send({
                          ...redo.last,
                          'type': 'stroke',
                          'mode': r['mode'],
                          'page': r['page'],
                        }) &&
                        mounted) {
                      setState(() => redo.removeLast());
                    }
                  },
          ),
        const SizedBox(height: 8),
        Align(
          child: ConstrainedBox(
            constraints: BoxConstraints(
              maxWidth:
                  (MediaQuery.sizeOf(context).height - 210).clamp(200, 1400) *
                  1400 /
                  788,
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: LessonStudioBoard(
                room: paintedRoom,
                slide: _slide,
                tool: _tool,
                width: _widths[_tool]!,
                color: _colors[_tool]!,
                penOnly: _penOnly,
                onStroke: _ink,
              ),
            ),
          ),
        ),
        const SizedBox(height: 8),
        if (!canWrite) const Text('Following the teacher’s board'),
      ],
    );
  }

  Widget _discussion(StudioJson r) {
    final teacher = r['teacher'] == true,
        q = r['quiz'],
        members = r['members'] as Map? ?? {};
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (teacher) ...[
          Text('Class pens', style: Theme.of(context).textTheme.titleLarge),
          if (members.isEmpty)
            const Text('Students appear here when they join.'),
          for (final m in members.entries)
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(m.value),
              subtitle: const Text('Allow writing'),
              value: r['pens'][m.key] == true,
              onChanged: _busy
                  ? null
                  : (v) => _send({'type': 'grant', 'id': m.key, 'allow': v}),
            ),
          const Divider(height: 28),
        ],
        Text('Class question', style: Theme.of(context).textTheme.titleLarge),
        Text(q?['prompt'] ?? 'Waiting for a question.'),
        if (q != null && q['mine'] != null) Text("Your answer: ${q['mine']}"),
        if (q != null && q['closed'] == true) const Text('Question closed'),
        if (teacher && q != null) ...[
          for (final entry in (q['answers'] as Map? ?? {}).entries)
            Text('${members[entry.key] ?? "Student"} · ${entry.value}'),
          if (q['closed'] != true)
            OutlinedButton(
              onPressed: _busy ? null : () => _send({'type': 'close'}),
              child: const Text('Close question'),
            ),
        ],
        if (teacher
            ? (q == null || q['closed'] == true)
            : (q != null && q['closed'] != true)) ...[
          TextField(
            controller: _answer,
            maxLength: 500,
            decoration: InputDecoration(
              labelText: teacher ? 'Question for the class' : 'Your answer',
            ),
          ),
          FilledButton(
            onPressed: _busy
                ? null
                : () async {
                    if (await _send({
                          'type': teacher ? 'ask' : 'answer',
                          if (!teacher) 'id': q['id'],
                          'text': _answer.text,
                        }) &&
                        mounted) {
                      _answer.clear();
                    }
                  },
            child: Text(teacher ? 'Ask class' : 'Submit answer'),
          ),
        ],
        const Divider(height: 28),
        Text('Doubts', style: Theme.of(context).textTheme.titleLarge),
        if (!teacher) ...[
          TextField(
            controller: _doubt,
            maxLength: 500,
            decoration: InputDecoration(
              labelText: "Doubt about page ${r['page']}",
            ),
          ),
          OutlinedButton(
            onPressed: _busy
                ? null
                : () async {
                    if (await _send({
                          'type': 'doubt',
                          'page': r['page'],
                          'text': _doubt.text,
                        }) &&
                        mounted) {
                      _doubt.clear();
                    }
                  },
            child: const Text('Raise doubt'),
          ),
        ],
        for (final d in (r['doubts'] as List).reversed)
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text(d['text']),
            subtitle: Text(
              "Page ${d['page']} · ${d['name']}${d['reply'] == '' ? '' : '\nTeacher: ${d['reply']}'}",
            ),
            trailing: teacher
                ? TextButton(
                    onPressed: () => _reply(d),
                    child: const Text('Reply'),
                  )
                : TextButton(
                    onPressed: _busy || (d['votes'] as List).contains(r['me'])
                        ? null
                        : () => _send({'type': 'vote', 'id': d['id']}),
                    child: Text(
                      "Me too · ${d['voteCount'] ?? d['votes'].length}",
                    ),
                  ),
          ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final r = _room;
    final heading = Theme.of(context).textTheme.titleLarge;
    return PopScope(
      canPop: _sending == 0,
      onPopInvokedWithResult: (popped, _) {
        if (!popped) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Saving class changes…')),
          );
        }
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Lesson Studio'),
          actions: [
            if (r != null && !_activity && _joinNow && !_installed)
              TextButton.icon(
                onPressed: _downloading ? null : _install,
                icon: const Icon(Icons.download_outlined),
                label: Text(
                  _downloading
                      ? '${(_progress * 100).round()}%'
                      : 'Save whole week',
                ),
              ),
            if (r != null && !_activity)
              IconButton(
                tooltip: _focus ? 'Show class activity' : 'Focus on board',
                icon: Icon(
                  _focus ? Icons.close_fullscreen : Icons.open_in_full,
                ),
                onPressed: () => setState(() => _focus = !_focus),
              ),
          ],
        ),
        body: SafeArea(
          child: Column(
            children: [
              if (_ready && _error == 'Could not read this page.')
                TextButton(
                  onPressed: () => _accept(_room!),
                  child: const Text('Retry page'),
                ),
              if (_error.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.all(8),
                  child: Text(
                    _error,
                    style: TextStyle(
                      color: Theme.of(context).colorScheme.error,
                    ),
                  ),
                ),
              if (_retryInk.isNotEmpty && _ready && _sending == 0)
                TextButton(
                  onPressed: () async {
                    for (final action in List<StudioJson>.of(_retryInk)) {
                      if (!await _send(action) || !mounted) return;
                      setState(() => _retryInk.remove(action));
                      await _saveDrafts();
                    }
                  },
                  child: Text('Retry ${_retryInk.length} unsaved strokes'),
                ),
              Expanded(
                child: r == null
                    ? ListView(
                        padding: const EdgeInsets.all(24),
                        children: [
                          Text(
                            'Week 3 · Quadratics',
                            style: Theme.of(context).textTheme.headlineMedium,
                          ),
                          if (_installed)
                            OutlinedButton.icon(
                              icon: const Icon(Icons.offline_pin_outlined),
                              label: const Text('Open saved week'),
                              onPressed: () => Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => const SavedWeekReader(),
                                ),
                              ),
                            ),
                          if (_lastRoom != null)
                            OutlinedButton.icon(
                              icon: const Icon(Icons.history),
                              label: const Text('Rejoin last class'),
                              onPressed: _busy
                                  ? null
                                  : () {
                                      _code.text = _lastRoom!;
                                      _send({'type': 'join'});
                                    },
                            ),
                          if (_canTeach)
                            FilledButton.icon(
                              onPressed: _busy
                                  ? null
                                  : () => _send({'type': 'create'}),
                              icon: const Icon(Icons.add),
                              label: const Text('Start a class'),
                            ),
                          const SizedBox(height: 18),
                          Text('Join your class', style: heading),
                          TextField(
                            controller: _code,
                            textCapitalization: TextCapitalization.characters,
                            maxLength: 12,
                            decoration: const InputDecoration(
                              labelText: 'Room code',
                            ),
                          ),
                          if (!_canTeach)
                            SwitchListTile(
                              contentPadding: EdgeInsets.zero,
                              title: const Text('Questions and doubts only'),
                              subtitle: const Text(
                                'Low data · skip board images',
                              ),
                              value: _activity,
                              onChanged: (v) => setState(() => _activity = v),
                            ),
                          OutlinedButton(
                            onPressed: _busy
                                ? null
                                : () => _send({'type': 'join'}),
                            child: const Text('Join class'),
                          ),
                        ],
                      )
                    : _activity
                    ? ListView(
                        padding: const EdgeInsets.all(16),
                        children: [
                          Text(
                            'Page ${r['page']} · ${r['mode']}',
                            style: heading,
                          ),
                          TextButton(
                            onPressed: _busy ? null : _showBoard,
                            child: const Text('Open shared board'),
                          ),
                          _discussion(r),
                        ],
                      )
                    : !_ready
                    ? Center(
                        child: Padding(
                          padding: const EdgeInsets.all(24),
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text('Week 3 notes', style: heading),
                              const Text(
                                'Read as you go, or save all 166 pages (6.75 MB) for offline use.',
                              ),
                              if (_checking || _downloading)
                                LinearProgressIndicator(
                                  value: _checking ? null : _progress,
                                ),
                              if (_downloading)
                                Text('${(_progress * 100).round()}%'),
                              if (!_checking && !_downloading)
                                FilledButton(
                                  onPressed: () {
                                    setState(() => _joinNow = true);
                                    _accept(_room!);
                                  },
                                  child: const Text('Join now'),
                                ),
                              if (!_checking && !_downloading)
                                OutlinedButton.icon(
                                  onPressed: _install,
                                  icon: const Icon(Icons.download),
                                  label: const Text('Save whole week'),
                                ),
                            ],
                          ),
                        ),
                      )
                    : LayoutBuilder(
                        builder: (context, box) {
                          final board = Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              Text(
                                "Week 3 · ${r['mode']} · Page ${r['page']}",
                                style: heading,
                              ),
                              SelectableText("Room ${r['code']}"),
                              _board(r),
                            ],
                          );
                          if (box.maxWidth >= 900 && !_focus) {
                            return Row(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                Expanded(
                                  child: SingleChildScrollView(
                                    padding: const EdgeInsets.all(18),
                                    child: board,
                                  ),
                                ),
                                const VerticalDivider(width: 1),
                                SizedBox(
                                  width: 290,
                                  child: SingleChildScrollView(
                                    padding: const EdgeInsets.all(14),
                                    child: _discussion(r),
                                  ),
                                ),
                              ],
                            );
                          }
                          return ListView(
                            padding: const EdgeInsets.all(14),
                            children: [
                              board,
                              if (!_focus) ...[
                                const Divider(height: 30),
                                _discussion(r),
                              ],
                            ],
                          );
                        },
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
