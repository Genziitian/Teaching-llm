import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../core/auth/auth_providers.dart';
import 'lesson_studio_pack.dart';

/// A saved week opens from device storage, even while the classroom is offline.
class SavedWeekReader extends ConsumerStatefulWidget {
  const SavedWeekReader({super.key});
  @override
  ConsumerState<SavedWeekReader> createState() => _ReaderState();
}

class _ReaderState extends ConsumerState<SavedWeekReader> {
  final _scratch = TextEditingController();
  SharedPreferences? _prefs;
  String? _owner, _error;
  int _page = 1;
  Future<Uint8List>? _image;
  bool _switching = false, _admitted = false;
  String get _prefix => 'maths1-week3-private:$_owner:';
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    _prefs = await SharedPreferences.getInstance();
    if (!mounted) return;
    _owner = await ref.read(tokenStorageProvider).userId();
    if (!mounted) return;
    if (!await ref.read(studioPackProvider).savedFor(_owner)) {
      if (mounted) {
        setState(
          () =>
              _error = 'Save this week from your classroom to read it offline.',
        );
      }
      return;
    }
    if (!mounted) return;
    _admitted = true;
    _show((_prefs!.getInt('${_prefix}page') ?? 1).clamp(1, 166));
  }

  void _show(int n) {
    _switching = true;
    _scratch.text = _owner == null
        ? ''
        : _prefs?.getString('${_prefix}scratch-$n') ?? '';
    setState(() {
      _page = n;
      _image = ref.read(studioPackProvider).page(n);
    });
    _switching = false;
    if (_owner != null) _prefs?.setInt('${_prefix}page', n);
  }

  @override
  void dispose() {
    _scratch.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!_admitted) {
      return Scaffold(
        appBar: AppBar(title: const Text('Saved week')),
        body: Center(
          child: _error == null
              ? const CircularProgressIndicator()
              : Text(_error!),
        ),
      );
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Saved week')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Row(
              children: [
                IconButton(
                  tooltip: 'Previous saved page',
                  onPressed: _page <= 1 ? null : () => _show(_page - 1),
                  icon: const Icon(Icons.chevron_left),
                ),
                DropdownButton<int>(
                  value: _page,
                  onChanged: (n) {
                    if (n != null) _show(n);
                  },
                  items: [
                    for (var i = 1; i <= 166; i++)
                      DropdownMenuItem<int>(value: i, child: Text('Page $i')),
                  ],
                ),
                const Text(' / 166'),
                IconButton(
                  tooltip: 'Next saved page',
                  onPressed: _page >= 166 ? null : () => _show(_page + 1),
                  icon: const Icon(Icons.chevron_right),
                ),
              ],
            ),
            FutureBuilder<Uint8List>(
              future: _image,
              builder: (context, snapshot) {
                if (snapshot.hasError) {
                  return const Text(
                    'The local page could not be read. Reopen the classroom to download it again.',
                  );
                }
                if (snapshot.connectionState != ConnectionState.done ||
                    !snapshot.hasData) {
                  return const LinearProgressIndicator();
                }
                return AspectRatio(
                  aspectRatio: 1400 / 788,
                  child: InteractiveViewer(
                    minScale: 1,
                    maxScale: 4,
                    child: Image.memory(snapshot.data!, fit: BoxFit.contain),
                  ),
                );
              },
            ),
            if (_owner != null)
              TextField(
                controller: _scratch,
                minLines: 2,
                maxLines: 8,
                decoration: const InputDecoration(
                  labelText: 'Private page notes',
                  helperText: 'Saved on this device',
                ),
                onChanged: (text) async {
                  if (_switching) return;
                  try {
                    await _prefs!.setString('${_prefix}scratch-$_page', text);
                  } catch (_) {
                    if (mounted) {
                      setState(() => _error = 'Could not save on this device.');
                    }
                  }
                },
              ),
            if (_error != null) Text(_error!),
          ],
        ),
      ),
    );
  }
}
