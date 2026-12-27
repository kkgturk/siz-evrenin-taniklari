-- Okur katılımı veritabanı (Cloudflare D1)
CREATE TABLE IF NOT EXISTS yolcu (
  id TEXT PRIMARY KEY,          -- okurun cihazında üretilen rastgele kimlik
  ad TEXT, sehir TEXT,
  sayfa INTEGER NOT NULL DEFAULT 0,
  durum TEXT NOT NULL DEFAULT 'bekliyor',  -- bekliyor | onay | red  (yalnız adın görünmesi için)
  ilk INTEGER NOT NULL, guncel INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS yolcu_guncel ON yolcu(guncel);

CREATE TABLE IF NOT EXISTS mektup (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sahip TEXT NOT NULL, kime TEXT NOT NULL, metin TEXT NOT NULL,
  ad TEXT, sehir TEXT, sayfa INTEGER,
  cevap TEXT,                    -- Bekir'in (yapay zekâ) cevabı, okura gösterilen
  cevap_yayinla INTEGER NOT NULL DEFAULT 0,
  durum TEXT NOT NULL DEFAULT 'bekliyor',
  zaman INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS mektup_durum ON mektup(durum, zaman);

CREATE TABLE IF NOT EXISTS cizgi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sahip TEXT NOT NULL,
  ad TEXT, sehir TEXT, sayfa INTEGER, cumle TEXT, okunan TEXT,
  foto BLOB NOT NULL, tur TEXT NOT NULL DEFAULT 'image/jpeg', en INTEGER, boy INTEGER,
  durum TEXT NOT NULL DEFAULT 'bekliyor',
  zaman INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS cizgi_durum ON cizgi(durum, zaman);

CREATE TABLE IF NOT EXISTS sinir (
  anahtar TEXT PRIMARY KEY, sayi INTEGER NOT NULL
);

-- "Sen ne gördün?": okurun metafizik düğüm sahnelerine yorumu (yayımlanmaz, yalnız yazarlar okur)
CREATE TABLE IF NOT EXISTS gorus (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sahip TEXT NOT NULL,
  sahne TEXT NOT NULL,
  metin TEXT NOT NULL,
  ad TEXT,
  durum TEXT NOT NULL DEFAULT 'yeni',
  zaman INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS gorus_sahne ON gorus(sahne, zaman);

-- "Birlikte Medine'ye yürüyoruz": okur başına günlük adım (yalnız sayı; konum tutulmaz)
CREATE TABLE IF NOT EXISTS adim (
  sahip TEXT NOT NULL,
  gun TEXT NOT NULL,
  adim INTEGER NOT NULL,
  PRIMARY KEY (sahip, gun)
);

CREATE TABLE IF NOT EXISTS tarik(sahip TEXT, gece TEXT, gok TEXT, enlem INTEGER, boylam INTEGER, PRIMARY KEY(sahip,gece));
CREATE TABLE IF NOT EXISTS nabiz(sahip TEXT PRIMARY KEY, zaman INTEGER, bpm INTEGER);
CREATE TABLE IF NOT EXISTS nobet(sahip TEXT, gece TEXT, saat INTEGER, kelime TEXT, bolge TEXT, zaman INTEGER, PRIMARY KEY(sahip,gece,saat));
CREATE TABLE IF NOT EXISTS ates(sahip TEXT PRIMARY KEY, isi REAL, zaman INTEGER, gun TEXT);
CREATE INDEX IF NOT EXISTS ates_zaman ON ates(zaman);

CREATE TABLE IF NOT EXISTS kuyu(sahip TEXT, gun TEXT, girdi INTEGER, zaman INTEGER, bitti INTEGER, kirba INTEGER DEFAULT 0, ikram INTEGER DEFAULT 0, aldi INTEGER DEFAULT 0, PRIMARY KEY(sahip,gun));
