import 'package:flutter/material.dart';

const inkColors = [
  '#263238',
  '#155a9a',
  '#187d64',
  '#c64744',
  '#db9d12',
  '#8851b8',
];
Color inkColor(String hex) =>
    Color(0xff000000 | int.parse(hex.substring(1), radix: 16));

class StudioPalette extends StatelessWidget {
  const StudioPalette({
    super.key,
    required this.tool,
    required this.color,
    required this.width,
    required this.penOnly,
    required this.onTool,
    required this.onColor,
    required this.onWidth,
    required this.onPenOnly,
    required this.undo,
    required this.redo,
  });
  final String tool, color;
  final double width;
  final bool penOnly;
  final ValueChanged<String> onTool, onColor;
  final ValueChanged<double> onWidth;
  final ValueChanged<bool> onPenOnly;
  final VoidCallback? undo, redo;

  @override
  Widget build(BuildContext context) {
    const icons = {
      'Pen': Icons.edit_rounded,
      'Pencil': Icons.draw_outlined,
      'Highlighter': Icons.border_color_outlined,
      'Line': Icons.show_chart,
      'Eraser': Icons.auto_fix_normal,
    };
    return Material(
      color: Theme.of(context).colorScheme.surfaceContainerLow,
      borderRadius: BorderRadius.circular(20),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
        child: Wrap(
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: 2,
          children: [
            for (final entry in icons.entries)
              IconButton.filledTonal(
                tooltip: entry.key,
                isSelected: tool == entry.key,
                style: IconButton.styleFrom(
                  backgroundColor: tool == entry.key
                      ? Theme.of(context).colorScheme.primaryContainer
                      : Colors.transparent,
                ),
                icon: Icon(entry.value),
                onPressed: () => onTool(entry.key),
              ),
            IconButton(
              tooltip: 'Ink colour',
              icon: Icon(Icons.circle, color: inkColor(color)),
              onPressed: () async {
                final selected = await showDialog<String>(
                  context: context,
                  builder: (_) => _ColorDialog(color),
                );
                if (selected != null) onColor(selected);
              },
            ),
            PopupMenuButton<double>(
              tooltip: 'Stroke width',
              icon: const Icon(Icons.line_weight),
              initialValue: width,
              itemBuilder: (_) => [1.0, 2.0, 4.0, 8.0, 12.0, 23.0, 32.0, 48.0]
                  .map(
                    (w) => CheckedPopupMenuItem(
                      value: w,
                      checked: w == width,
                      child: Text('${w.toInt()} px'),
                    ),
                  )
                  .toList(),
              onSelected: onWidth,
            ),
            IconButton(
              tooltip: 'Undo my stroke',
              icon: const Icon(Icons.undo),
              onPressed: undo,
            ),
            IconButton(
              tooltip: 'Redo my stroke',
              icon: const Icon(Icons.redo),
              onPressed: redo,
            ),
            FilterChip(
              label: const Text('Stylus only'),
              selected: penOnly,
              onSelected: onPenOnly,
            ),
          ],
        ),
      ),
    );
  }
}

class _ColorDialog extends StatefulWidget {
  const _ColorDialog(this.initial);
  final String initial;
  @override
  State<_ColorDialog> createState() => _ColorDialogState();
}

class _ColorDialogState extends State<_ColorDialog> {
  late HSVColor hsv;
  late TextEditingController hex;
  String? error;
  @override
  void initState() {
    super.initState();
    hsv = HSVColor.fromColor(inkColor(widget.initial));
    hex = TextEditingController(text: widget.initial);
  }

  @override
  void dispose() {
    hex.dispose();
    super.dispose();
  }

  void setColor(HSVColor value) {
    setState(() {
      hsv = value;
      hex.text =
          '#${(hsv.toColor().toARGB32() & 0xffffff).toRadixString(16).padLeft(6, '0')}';
      error = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Ink colour'),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Wrap(
              children: [
                for (final c in inkColors)
                  IconButton(
                    tooltip: c,
                    icon: Icon(Icons.circle, color: inkColor(c)),
                    onPressed: () => setColor(HSVColor.fromColor(inkColor(c))),
                  ),
              ],
            ),
            for (final axis in ['Hue', 'Saturation', 'Brightness'])
              Row(
                children: [
                  SizedBox(width: 80, child: Text(axis)),
                  Expanded(
                    child: Slider(
                      semanticFormatterCallback: (v) => '$axis ${v.round()}',
                      value: axis == 'Hue'
                          ? hsv.hue
                          : axis == 'Saturation'
                          ? hsv.saturation
                          : hsv.value,
                      max: axis == 'Hue' ? 360 : 1,
                      onChanged: (v) => setColor(
                        axis == 'Hue'
                            ? hsv.withHue(v)
                            : axis == 'Saturation'
                            ? hsv.withSaturation(v)
                            : hsv.withValue(v),
                      ),
                    ),
                  ),
                ],
              ),
            TextField(
              controller: hex,
              decoration: InputDecoration(
                labelText: 'Hex colour',
                errorText: error,
                suffixIcon: Icon(Icons.circle, color: hsv.toColor()),
              ),
              onChanged: (s) {
                if (RegExp(r'^#[a-fA-F0-9]{6}$').hasMatch(s)) {
                  setState(() {
                    hsv = HSVColor.fromColor(inkColor(s));
                    error = null;
                  });
                }
              },
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        FilledButton(
          onPressed: () {
            final v = hex.text.trim();
            if (!RegExp(r'^#[a-fA-F0-9]{6}$').hasMatch(v)) {
              setState(() => error = 'Enter a six-digit hex colour');
              return;
            }
            Navigator.pop(context, v.toLowerCase());
          },
          child: const Text('Use colour'),
        ),
      ],
    );
  }
}
