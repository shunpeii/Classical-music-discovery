import json
import runpy
import tempfile
import unittest
from pathlib import Path
from types import ModuleType
from unittest.mock import Mock, patch


class PortraitContentTests(unittest.TestCase):
    def test_existing_portraits_preserve_authored_fields_and_generated_master(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            content = root / 'content/composers'
            images = root / 'public/images/composers'
            config = root / 'config'
            generated = root / 'public/data/master'
            for folder in (content, images, config, generated):
                folder.mkdir(parents=True)
            composer = {
                'id': 'bach', 'name': 'バッハ', 'eraId': 'baroque',
                'birth': 1685, 'death': 1750, 'order': 23,
                'profile': '編集済みの人物紹介',
                'relationships': [{'id': 'cpebach', 'label': '息子'}],
                'portrait': 'images/composers/bach.webp',
            }
            source = content / 'bach.json'
            source.write_text(json.dumps(composer), encoding='utf-8')
            (images / 'bach.webp').write_bytes(b'existing image')
            (images / 'bach.thumb.webp').write_bytes(b'existing thumbnail')
            credit = {'bach': {'artist': 'Original artist', 'source': 'https://example.com/image', 'license': 'Public domain', 'licenseUrl': ''}}
            (images / 'credits.json').write_text(json.dumps(credit), encoding='utf-8')
            (config / 'portrait_sources.json').write_text('{}', encoding='utf-8')
            master = generated / 'composers.json'
            master.write_text('generated file must not be read or written', encoding='utf-8')
            pil = ModuleType('PIL')
            pil.Image = Mock()
            pil.ImageOps = Mock()
            with patch('scripts.paths.ROOT', root), patch('scripts.paths.CONFIG', config), patch.dict('sys.modules', {'PIL': pil}), patch('urllib.request.urlopen', side_effect=AssertionError('Unexpected network request')):
                runpy.run_module('scripts.portraits.fetch_portraits', run_name='__main__')
            self.assertEqual(json.loads(source.read_text(encoding='utf-8')), composer)
            self.assertEqual(json.loads((images / 'credits.json').read_text(encoding='utf-8')), credit)
            self.assertEqual(master.read_text(encoding='utf-8'), 'generated file must not be read or written')
            self.assertIn('バッハ', (images / 'credits.html').read_text(encoding='utf-8'))
