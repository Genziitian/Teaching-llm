import 'dart:async';

import 'package:flutter/material.dart';

import 'lesson_studio_board.dart';

typedef SendStudioAction = Future<bool> Function(StudioJson action);

class StudioLessonNavigation extends StatefulWidget {
  const StudioLessonNavigation({
    super.key,
    required this.room,
    required this.send,
    required this.pageTitles,
    required this.previewGraph,
  });
  final StudioJson room;
  final SendStudioAction send;
  final List<String> pageTitles;
  final ValueChanged<StudioJson?> previewGraph;
  @override
  State<StudioLessonNavigation> createState() => _NavigationState();
}

class _NavigationState extends State<StudioLessonNavigation>
    with WidgetsBindingObserver {
  Timer? timer;
  bool advancing = false;
  StudioJson? draft;
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state != AppLifecycleState.resumed && timer != null) stop();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    timer?.cancel();
    super.dispose();
  }

  @override
  void didUpdateWidget(StudioLessonNavigation oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.room['mode'] != oldWidget.room['mode'] ||
        widget.room['page'] != oldWidget.room['page']) {
      timer?.cancel();
      timer = null;
      draft = null;
    }
  }

  void stop() {
    timer?.cancel();
    setState(() => timer = null);
  }

  Future<void> play() async {
    if (timer != null) {
      stop();
      return;
    }
    if (widget.room['step'] == 3 &&
        !await widget.send({'type': 'step', 'step': 0})) {
      return;
    }
    if (!mounted) return;
    setState(
      () =>
          timer = Timer.periodic(const Duration(milliseconds: 1600), (_) async {
            if (advancing) return;
            if (widget.room['step'] == 3) {
              stop();
              return;
            }
            advancing = true;
            final ok = await widget.send({
              'type': 'step',
              'step': widget.room['step'] + 1,
            });
            advancing = false;
            if (mounted && !ok) stop();
          }),
    );
  }

  Future<void> navigate(int page, String mode) =>
      widget.send({'type': 'navigate', 'page': page, 'mode': mode});
  @override
  Widget build(BuildContext context) {
    final r = widget.room, page = r['page'] as int, mode = r['mode'] as String;
    final g = draft ?? r['graph'];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Wrap(
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            IconButton(
              tooltip: 'Previous page',
              onPressed: page <= 1 ? null : () => navigate(page - 1, 'Notes'),
              icon: const Icon(Icons.chevron_left),
            ),
            TextButton.icon(
              onPressed: () async {
                final target = await showModalBottomSheet<int>(
                  context: context,
                  showDragHandle: true,
                  isScrollControlled: true,
                  builder: (context) =>
                      _PagePicker(titles: widget.pageTitles, current: page),
                );
                if (target != null && mounted) await navigate(target, 'Notes');
              },
              icon: const Icon(Icons.menu_book_outlined),
              label: Text('Page $page / 166'),
            ),
            IconButton(
              tooltip: 'Next page',
              onPressed: page >= 166 ? null : () => navigate(page + 1, 'Notes'),
              icon: const Icon(Icons.chevron_right),
            ),
            IconButton(
              tooltip: 'Mark important',
              onPressed: () => widget.send({'type': 'star', 'page': page}),
              icon: Icon(
                (r['stars'] as List? ?? []).contains(page)
                    ? Icons.star
                    : Icons.star_border,
              ),
            ),
          ],
        ),
        Wrap(
          spacing: 6,
          children: [
            for (final item in ['Notes', 'Graph', 'Area model', 'Whiteboard'])
              ChoiceChip(
                label: Text(item),
                selected: mode == item,
                onSelected: (_) => navigate(page, item),
              ),
          ],
        ),
        if (mode == 'Graph')
          Wrap(
            children: [
              for (final axis in ['a', 'h', 'k'])
                SizedBox(
                  width: 210,
                  child: Row(
                    children: [
                      Text('$axis = ${g[axis]}'),
                      Expanded(
                        child: Slider(
                          key: ValueKey('graph-$axis'),
                          value: axis == 'a'
                              ? [
                                  -3,
                                  -2,
                                  -1,
                                  1,
                                  2,
                                  3,
                                ].indexOf(g[axis]).toDouble()
                              : (g[axis] as num).toDouble(),
                          min: axis == 'a' ? 0 : -4,
                          max: axis == 'a' ? 5 : 4,
                          divisions: axis == 'a' ? 5 : 8,
                          onChanged: (v) {
                            setState(
                              () => draft = {
                                ...g,
                                axis: axis == 'a'
                                    ? [-3, -2, -1, 1, 2, 3][v.round()]
                                    : v.round(),
                              },
                            );
                            widget.previewGraph(draft);
                          },
                          onChangeEnd: (_) async {
                            if (draft == null) return;
                            await widget.send({'type': 'graph', ...draft!});
                            if (mounted) {
                              setState(() => draft = null);
                              widget.previewGraph(null);
                            }
                          },
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        if (mode == 'Area model')
          Wrap(
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              IconButton(
                tooltip: 'Previous step',
                onPressed: r['step'] == 0
                    ? null
                    : () {
                        stop();
                        widget.send({'type': 'step', 'step': r['step'] - 1});
                      },
                icon: const Icon(Icons.skip_previous),
              ),
              Text('Step ${r['step'] + 1} of 4'),
              IconButton(
                tooltip: 'Next step',
                onPressed: r['step'] == 3
                    ? null
                    : () {
                        stop();
                        widget.send({'type': 'step', 'step': r['step'] + 1});
                      },
                icon: const Icon(Icons.skip_next),
              ),
              TextButton.icon(
                onPressed: play,
                icon: Icon(timer == null ? Icons.play_arrow : Icons.pause),
                label: Text(timer == null ? 'Play demonstration' : 'Pause'),
              ),
            ],
          ),
      ],
    );
  }
}

class _PagePicker extends StatefulWidget {
  const _PagePicker({required this.titles, required this.current});
  final List<String> titles;
  final int current;
  @override
  State<_PagePicker> createState() => _PagePickerState();
}

class _PagePickerState extends State<_PagePicker> {
  String query = '';
  @override
  Widget build(BuildContext context) {
    final pages = List.generate(166, (i) => i + 1)
        .where(
          (n) => '$n ${n <= widget.titles.length ? widget.titles[n - 1] : ''}'
              .toLowerCase()
              .contains(query.toLowerCase()),
        )
        .toList();
    return SafeArea(
      child: SizedBox(
        height: MediaQuery.sizeOf(context).height * .7,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: TextField(
                decoration: const InputDecoration(
                  labelText: 'Find page or topic',
                  prefixIcon: Icon(Icons.search),
                ),
                onChanged: (s) => setState(() => query = s),
              ),
            ),
            Expanded(
              child: ListView.builder(
                itemCount: pages.length,
                itemBuilder: (context, i) {
                  final n = pages[i];
                  return ListTile(
                    selected: n == widget.current,
                    leading: Text('$n'),
                    title: Text(
                      n <= widget.titles.length
                          ? widget.titles[n - 1]
                          : 'Page $n',
                    ),
                    onTap: () => Navigator.pop(context, n),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
