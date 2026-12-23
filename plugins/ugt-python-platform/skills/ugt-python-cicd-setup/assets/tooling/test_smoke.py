# smoke test ขั้นต่ำให้ pipeline รันผ่าน — ไม่ใช่ test suite จริง
# โค้ดใหม่หลังจากนี้ต้องมี test คู่กัน (Quality Gate ไม่มีขั้นต่ำของ coverage จึงไม่เตือนให้)
import importlib


def test_app_importable():
    assert importlib.import_module("__APP_MODULE__")
