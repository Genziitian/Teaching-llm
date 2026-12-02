import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/foundation.dart';

typedef StudioJson = Map<String, dynamic>;

class LessonStudioBoard extends StatefulWidget {
  const LessonStudioBoard({
    super.key,
    required this.room,
    required this.slide,
    required this.onStroke,
    required this.tool,
    this.color = "#155a9a",
    this.width = 4,
    this.penOnly = false,
  });
  final StudioJson room;
  final Uint8List? slide;
  final String tool, color;
  final double width;
  final bool penOnly;
  final Future<void> Function(StudioJson) onStroke;

  @override
  State<LessonStudioBoard> createState() => _LessonStudioBoardState();
}

class _LessonStudioBoardState extends State<LessonStudioBoard> {
  final _points = <List<double>>[];
  int? _pointer;
  bool get _enabled =>
      widget.room['teacher'] == true ||
      widget.room['pens'][widget.room['me']] == true;

  @override
  void didUpdateWidget(LessonStudioBoard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!_enabled ||
        oldWidget.room['page'] != widget.room['page'] ||
        oldWidget.room['mode'] != widget.room['mode']) {
      _pointer = null;
      _points.clear();
    }
  }

  @override
  Widget build(BuildContext context) {
    final room = widget.room;
    final strokes =
        (room['ink']['${room['mode']}-${room['page']}'] as List?) ?? [];
    return AspectRatio(
      aspectRatio: 1400 / 788,
      child: LayoutBuilder(
        builder: (context, constraints) {
          List<double> point(Offset local) => [
            (local.dx / constraints.maxWidth).clamp(0.0, 1.0),
            (local.dy / constraints.maxHeight).clamp(0.0, 1.0),
          ];
          final color = widget.color;
          return ColoredBox(
            color: const Color(0xfffffef8),
            child: Stack(
              fit: StackFit.expand,
              children: [
                if (room['mode'] == 'Notes' && widget.slide != null)
                  Image.memory(widget.slide!, fit: BoxFit.fill),
                if (room['mode'] == 'Notes' && widget.slide == null)
                  const Center(child: Text('Loading lesson page…')),
                RawGestureDetector(
                  gestures: _enabled
                      ? <Type, GestureRecognizerFactory>{
                          EagerGestureRecognizer:
                              GestureRecognizerFactoryWithHandlers<
                                EagerGestureRecognizer
                              >(EagerGestureRecognizer.new, (recognizer) {
                                recognizer.supportedDevices = widget.penOnly
                                    ? {
                                        PointerDeviceKind.stylus,
                                        PointerDeviceKind.invertedStylus,
                                        PointerDeviceKind.mouse,
                                      }
                                    : null;
                              }),
                        }
                      : const {},
                  child: Listener(
                    behavior: HitTestBehavior.opaque,
                    onPointerDown: (e) {
                      if (!_enabled ||
                          _pointer != null ||
                          e.buttons != kPrimaryButton) {
                        return;
                      }
                      final stylus =
                          e.kind == PointerDeviceKind.stylus ||
                          e.kind == PointerDeviceKind.invertedStylus;
                      if (widget.penOnly &&
                          !stylus &&
                          e.kind != PointerDeviceKind.mouse) {
                        return;
                      }
                      if (widget.tool == 'Eraser' ||
                          e.kind == PointerDeviceKind.invertedStylus) {
                        final target = point(e.localPosition);
                        for (final s in strokes.reversed) {
                          if (room['teacher'] != true &&
                              s['by'] != room['me']) {
                            continue;
                          }
                          if (_hitStroke(s, target)) {
                            widget.onStroke({
                              'type': 'erase',
                              'id': s['id'],
                              'page': room['page'],
                              'mode': room['mode'],
                            });
                            break;
                          }
                        }
                        return;
                      }
                      _pointer = e.pointer;
                      setState(() => _points.add(point(e.localPosition)));
                    },
                    onPointerMove: (e) {
                      if (e.pointer != _pointer || _points.length >= 5999) {
                        return;
                      }
                      setState(() {
                        final p = point(e.localPosition);
                        if (widget.tool == 'Line' && _points.length > 1) {
                          _points[1] = p;
                        } else {
                          _points.add(p);
                        }
                      });
                    },
                    onPointerCancel: (e) {
                      if (e.pointer == _pointer) {
                        setState(() {
                          _points.clear();
                          _pointer = null;
                        });
                      }
                    },
                    onPointerUp: (e) {
                      if (e.pointer != _pointer || !_enabled) return;
                      final points = List<List<double>>.of(_points);
                      setState(() {
                        _points.clear();
                        _pointer = null;
                      });
                      widget.onStroke({
                        'type': 'stroke',
                        'page': room['page'],
                        'mode': room['mode'],
                        'tool': widget.tool,
                        'color': color,
                        'width': widget.width,
                        'id':
                            'm-${DateTime.now().microsecondsSinceEpoch}-${math.Random.secure().nextInt(1 << 30)}',
                        'points': points,
                      });
                    },
                    child: CustomPaint(
                      painter: _BoardPainter(room, [
                        ...strokes,
                        if (_points.isNotEmpty)
                          {
                            'tool': widget.tool,
                            'color': color,
                            'width': widget.width,
                            'points': List.of(_points),
                          },
                      ]),
                    ),
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

bool _hitStroke(dynamic stroke, List<double> p) {
  final points = stroke['points'] as List;
  final radius = math.max(
    14.0,
    ((stroke['width'] as num?)?.toDouble() ?? 4) / 2 + 5,
  );
  for (var i = 0; i < points.length; i++) {
    final a = points[i], b = points[i + 1 < points.length ? i + 1 : i];
    final dx = (b[0] - a[0]) * 1400.0,
        dy = (b[1] - a[1]) * 788.0,
        x = (p[0] - a[0]) * 1400.0,
        y = (p[1] - a[1]) * 788.0;
    final norm = dx * dx + dy * dy;
    final t = norm == 0 ? 0 : ((x * dx + y * dy) / norm).clamp(0.0, 1.0);
    if (math.pow(x - t * dx, 2) + math.pow(y - t * dy, 2) <= radius * radius) {
      return true;
    }
  }
  return false;
}

class _BoardPainter extends CustomPainter {
  const _BoardPainter(this.room, this.strokes);
  final StudioJson room;
  final List<dynamic> strokes;
  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 1400, size.height / 788);
    canvas.clipRect(const Rect.fromLTWH(0, 0, 1400, 788));
    void label(String value, double x, double y, double fontSize) {
      final painter = TextPainter(
        text: TextSpan(
          text: value,
          style: TextStyle(
            color: const Color(0xff1c403d),
            fontFamily: 'serif',
            fontSize: fontSize,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      painter.paint(canvas, Offset(x, y - fontSize));
    }

    if (room['mode'] == 'Graph') {
      final g = room['graph'];
      const u = 52.0, ox = 700.0, oy = 394.0;
      for (var i = -14; i <= 14; i++) {
        final grid = Paint()
          ..color = (i == 0 ? const Color(0xff748982) : const Color(0xffdde4da))
          ..strokeWidth = i == 0 ? 3 : 1;
        canvas.drawLine(Offset(ox + i * u, 0), Offset(ox + i * u, 788), grid);
        canvas.drawLine(Offset(0, oy + i * u), Offset(1400, oy + i * u), grid);
        if (i != 0 && i.isEven) {
          label('$i', ox + i * u + 3, oy + 24, 18);
          label('$i', ox + 5, oy - i * u - 4, 18);
        }
      }
      final a = (g['a'] as num).toDouble(),
          h = (g['h'] as num).toDouble(),
          k = (g['k'] as num).toDouble();
      label(
        'y = ${g['a']}(x ${h < 0 ? '+' : '−'} ${h.abs().toInt()})² ${k < 0 ? '−' : '+'} ${k.abs().toInt()}',
        30,
        50,
        30,
      );
      final curve = Path();
      for (var px = 0.0; px <= 1400; px += 2) {
        final x = (px - ox) / u - h, y = oy - (a * x * x + k) * u;
        if (px == 0) {
          curve.moveTo(px, y);
        } else {
          curve.lineTo(px, y);
        }
      }
      canvas.drawPath(
        curve,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 5
          ..color = const Color(0xff0d756b),
      );
      canvas.drawCircle(
        Offset(ox + h * u, oy - k * u),
        9,
        Paint()..color = const Color(0xffc95334),
      );
      label(
        'Vertex (${g['h']}, ${g['k']})',
        ox + h * u + 14,
        oy - k * u - 12,
        24,
      );
    } else if (room['mode'] == 'Area model') {
      final step = room['step'] as int;
      void tile(
        double x,
        double y,
        double w,
        double h,
        int color,
        String text,
      ) {
        canvas.drawRect(
          Rect.fromLTWH(x, y, w - 3, h - 3),
          Paint()..color = Color(color),
        );
        label(text, x + w / 2 - 18, y + h / 2 + 8, 30);
      }

      label('Completing the square', 65, 75, 46);
      tile(280, 155, 340, 340, 0xffb0dacf, 'x²');
      if (step >= 1) {
        tile(620, 155, 110, 340, 0xffead299, '3x');
        tile(280, 495, 340, 110, 0xffead299, '3x');
      }
      if (step >= 2) tile(620, 495, 110, 110, 0xffe99d88, '9');
      label(['x²', 'x² + 6x', 'x² + 6x + 9', '(x + 3)²'][step], 790, 370, 48);
      label(
        [
          'Start with an x by x square.',
          'Split 6x into two 3x strips.',
          'Fill the missing 3 by 3 corner.',
          'The new side length is x + 3.',
        ][step],
        65,
        690,
        34,
      );
    }
    for (final s in strokes) {
      final pts = s['points'] as List;
      if (pts.isEmpty) continue;
      Offset xy(dynamic p) =>
          Offset((p[0] as num) * 1400.0, (p[1] as num) * 788.0);
      final highlight = s['tool'] == 'Highlighter';
      final paint = Paint()
        ..color = Color(
          int.parse(
            (highlight
                    ? '52'
                    : s['tool'] == 'Pencil'
                    ? 'b8'
                    : 'ff') +
                (s['color'] as String).substring(1),
            radix: 16,
          ),
        )
        ..strokeWidth =
            (s['width'] as num?)?.toDouble() ??
            (highlight
                ? 23
                : s['tool'] == 'Pencil'
                ? 2
                : 4)
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round;
      final first = xy(pts.first);
      if (pts.length == 1) {
        canvas.drawCircle(first, paint.strokeWidth / 2, paint);
        continue;
      }
      final path = Path()..moveTo(first.dx, first.dy);
      for (final p in pts.skip(1)) {
        final offset = xy(p);
        path.lineTo(offset.dx, offset.dy);
      }
      canvas.drawPath(path, paint..style = PaintingStyle.stroke);
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_BoardPainter oldDelegate) => true;
}
