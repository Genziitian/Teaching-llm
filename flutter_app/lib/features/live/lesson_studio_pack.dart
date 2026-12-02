import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../core/api/api_client.dart';

final studioPackProvider = Provider<LessonStudioPack>(
  (ref) => LessonStudioPack(),
);

/// Week 3 is one immutable pack, shared by rooms on this device.
class LessonStudioPack {
  LessonStudioPack({this.directory});
  final Directory? directory;
  static const expectedBytes = 6748122;
  static const expectedHash =
      'd0ed5e4daefb62f9a31a3f3ec663d5a17a6354586b43b6b6cd1eb593ad664695';
  File? _file;
  List<(int, int)>? _index;
  static String _editionKey(String id) =>
      'lesson-studio-edition:$expectedHash:$id';
  Future<bool> savedFor(String? id) async {
    if (id == null || id.isEmpty) return false;
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(_editionKey(id)) == true && await available();
  }

  /// Called only after the server has admitted this account to the room.
  Future<void> grantEdition(String id) async {
    final prefs = await SharedPreferences.getInstance();
    if (!await prefs.setBool(_editionKey(id), true)) {
      throw const FileSystemException('Could not save offline admission.');
    }
  }

  Future<File> _target() async {
    final base = directory ?? await getApplicationSupportDirectory();
    final dir = Directory('${base.path}/lesson-studio');
    await dir.create(recursive: true);
    return File('${dir.path}/week3-$expectedHash.pack');
  }

  List<(int, int)> _verify(Uint8List bytes) {
    if (bytes.length != expectedBytes ||
        ascii.decode(bytes.sublist(0, 8), allowInvalid: true) != 'W03PACK1' ||
        sha256.convert(bytes).toString() != expectedHash) {
      throw const FormatException('The downloaded notes failed verification.');
    }
    final data = ByteData.sublistView(bytes);
    if (data.getUint32(8, Endian.little) != 166) {
      throw const FormatException('Incomplete lesson index.');
    }
    var previous = 12 + 166 * 8;
    final index = <(int, int)>[];
    for (var i = 0; i < 166; i++) {
      final offset = data.getUint32(12 + i * 8, Endian.little),
          length = data.getUint32(16 + i * 8, Endian.little);
      if (offset != previous || length < 12 || offset + length > bytes.length) {
        throw const FormatException('Invalid lesson page.');
      }
      index.add((offset, length));
      previous = offset + length;
    }
    if (previous != bytes.length) {
      throw const FormatException('Invalid lesson length.');
    }
    return index;
  }

  Future<bool> available() async {
    if (_index != null) return true;
    final f = await _target();
    if (!await f.exists()) return false;
    try {
      _index = _verify(await f.readAsBytes());
      _file = f;
      return true;
    } on FormatException {
      return false;
    }
  }

  Future<void> install(
    ApiClient api,
    String room,
    ProgressCallback progress,
    CancelToken cancel,
  ) async {
    if (await available()) return;
    final target = await _target(),
        temp = File(
          '${target.path}.${DateTime.now().microsecondsSinceEpoch}.part',
        );
    try {
      final response = await api.getBytes(
        '/api/lesson-studio',
        query: {'room': room, 'asset': 'slides-v1.pack'},
        progress: progress,
        cancelToken: cancel,
      );
      await temp.writeAsBytes(response.data!, flush: true);
      final validated = _verify(await temp.readAsBytes());
      await temp.rename(target.path);
      _file = target;
      _index = validated;
    } finally {
      if (await temp.exists()) await temp.delete();
    }
  }

  /// Only the first view of a slide makes a network request for this account.
  Future<Uint8List> onlinePage(
    ApiClient api,
    String room,
    String user,
    int n,
  ) async {
    if (n < 1 || n > 166) throw RangeError.range(n, 1, 166);
    final base = (await _target()).parent;
    final key = sha256.convert(utf8.encode(user));
    final cache = Directory('${base.path}/pages-$expectedHash/$key');
    final entry = File('${cache.path}/$n.webp');
    bool valid(Uint8List data) =>
        data.length >= 12 &&
        ascii.decode(data.sublist(0, 4), allowInvalid: true) == 'RIFF' &&
        ascii.decode(data.sublist(8, 12), allowInvalid: true) == 'WEBP' &&
        ByteData.sublistView(data).getUint32(4, Endian.little) + 8 ==
            data.length;
    if (await entry.exists()) {
      final saved = await entry.readAsBytes();
      if (valid(saved)) return saved;
    }
    final res = await api.getBytes(
      '/api/lesson-studio',
      query: {'room': room, 'asset': '$n.webp'},
    );
    final data = Uint8List.fromList(res.data!);
    if (!valid(data)) throw const FormatException('Incomplete slide download.');
    await cache.create(recursive: true);
    final tmp = File(
      '${entry.path}.${DateTime.now().microsecondsSinceEpoch}.part',
    );
    try {
      await tmp.writeAsBytes(data, flush: true);
      await tmp.rename(entry.path);
    } finally {
      if (await tmp.exists()) await tmp.delete();
    }
    return data;
  }

  Future<Uint8List> page(int n) async {
    if (_index == null || n < 1 || n > 166) {
      throw StateError('Install Week 3 notes first.');
    }
    final (offset, length) = _index![n - 1];
    final file = await _file!.open();
    try {
      await file.setPosition(offset);
      final bytes = await file.read(length);
      if (bytes.length != length) {
        _index = null;
        throw const FormatException('Incomplete local page.');
      }
      return bytes;
    } finally {
      await file.close();
    }
  }
}
