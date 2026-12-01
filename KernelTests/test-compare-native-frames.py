import importlib.util
import tempfile
import unittest
from pathlib import Path
from PIL import Image

spec=importlib.util.spec_from_file_location('gate',Path(__file__).with_name('compare-native-frames.py'))
gate=importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)

class GateTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.root=Path(self.temp.name)
        self.old=self.root/'old.png'
        self.new=self.root/'new.png'
        self.size=(20,20)
        Image.new('RGB',self.size,(10,20,30)).save(self.old)
        Image.new('RGBA',self.size,(10,20,30,255)).save(self.new)
    def tearDown(self):
        self.temp.cleanup()
    def result(self,motion=False):
        return gate.compare_frame(self.old,self.new,self.size,motion)[0]
    def test_decoded_rgb_not_file_bytes(self):
        self.assertEqual(self.result()['changedPixels'],0)
        self.assertTrue(self.result()['passed'])
    def test_static_one_pixel_fails(self):
        with Image.open(self.new) as im:
            im.putpixel((0,0),(11,20,30,255)); im.save(self.new)
        self.assertEqual(self.result()['changedPixels'],1)
        self.assertFalse(self.result()['passed'])
        self.assertTrue(self.result(True)['passed'])
    def test_difference_bounds(self):
        with Image.open(self.new) as im:
            im.putpixel((3,4),(30,40,50,255)); im.putpixel((10,12),(30,40,50,255)); im.save(self.new)
        self.assertEqual(self.result()['differenceBounds'],[3,4,11,13])
        self.assertFalse(self.result()['passed'])
    def test_motion_brightness_shift_fails(self):
        Image.new('RGB',self.size,(11,21,31)).save(self.new)
        self.assertFalse(self.result(True)['passed'])
    def test_wrong_dimensions_fail(self):
        Image.new('RGB',(21,20)).save(self.new)
        with self.assertRaises(ValueError):self.result()
    def test_missing_frames_are_not_pass(self):
        report=gate.compare(self.root/'a',self.root/'b',self.root/'out',[self.size])
        self.assertEqual(report['status'],'failed')
        self.assertEqual(report['frames'],6)
        self.assertEqual(report['identical'],0)
    def test_high_contrast_motion_fails_mean(self):
        with Image.open(self.new) as im:
            for x in range(4):im.putpixel((x,0),(255,255,255,255))
            im.save(self.new)
        result=self.result(True)
        self.assertEqual(result['changedPixelPercent'],1.0)
        self.assertGreater(result['meanAbsoluteChannelDifference'],.5)
        self.assertFalse(result['passed'])

if __name__=='__main__':unittest.main()
