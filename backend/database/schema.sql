CREATE TABLE IF NOT EXISTS casas_cambio (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  direccion VARCHAR(180) NOT NULL,
  telefono VARCHAR(40),
  horario VARCHAR(120),
  sitio_web VARCHAR(220),
  fuente_cotizacion VARCHAR(260),
  permite_actualizacion BOOLEAN DEFAULT FALSE,
  mapa_url VARCHAR(220),
  descripcion TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE casas_cambio
ADD COLUMN IF NOT EXISTS fuente_cotizacion VARCHAR(260);

ALTER TABLE casas_cambio
ADD COLUMN IF NOT EXISTS permite_actualizacion BOOLEAN DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS monedas (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(8) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  pais VARCHAR(80),
  simbolo VARCHAR(12),
  es_base BOOLEAN DEFAULT FALSE,
  es_principal BOOLEAN DEFAULT FALSE,
  activo BOOLEAN DEFAULT TRUE
);

ALTER TABLE monedas
ADD COLUMN IF NOT EXISTS pais VARCHAR(80);

ALTER TABLE monedas
ADD COLUMN IF NOT EXISTS es_principal BOOLEAN DEFAULT FALSE;

ALTER TABLE monedas
ADD COLUMN IF NOT EXISTS activo BOOLEAN DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS cotizaciones (
  id SERIAL PRIMARY KEY,
  casa_cambio_id INTEGER NOT NULL REFERENCES casas_cambio(id) ON DELETE CASCADE,
  moneda_id INTEGER NOT NULL REFERENCES monedas(id) ON DELETE CASCADE,
  compra NUMERIC(14, 4) NOT NULL,
  venta NUMERIC(14, 4) NOT NULL,
  variacion NUMERIC(8, 4) DEFAULT 0,
  tendencia VARCHAR(20),
  fuente VARCHAR(260) DEFAULT 'datos-de-ejemplo',
  es_real BOOLEAN DEFAULT FALSE,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT cotizacion_unica_por_casa_moneda UNIQUE (casa_cambio_id, moneda_id)
);

ALTER TABLE cotizaciones
ADD COLUMN IF NOT EXISTS variacion NUMERIC(8, 4) DEFAULT 0;

ALTER TABLE cotizaciones
ADD COLUMN IF NOT EXISTS tendencia VARCHAR(20);

ALTER TABLE cotizaciones
ADD COLUMN IF NOT EXISTS fuente VARCHAR(260) DEFAULT 'datos-de-ejemplo';

ALTER TABLE cotizaciones
ADD COLUMN IF NOT EXISTS es_real BOOLEAN DEFAULT FALSE;

ALTER TABLE cotizaciones
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE cotizaciones
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE IF NOT EXISTS avisos (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(140) NOT NULL,
  descripcion TEXT NOT NULL,
  tipo VARCHAR(40) NOT NULL,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS integrantes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  rol VARCHAR(120) NOT NULL,
  cargo_tecnico VARCHAR(180),
  descripcion TEXT
);

ALTER TABLE integrantes
ADD COLUMN IF NOT EXISTS cargo_tecnico VARCHAR(180);

ALTER TABLE integrantes
ADD COLUMN IF NOT EXISTS descripcion TEXT;

ALTER TABLE integrantes
ALTER COLUMN descripcion TYPE TEXT;

INSERT INTO monedas (codigo, nombre, pais, simbolo, es_base, es_principal, activo)
VALUES
  ('PYG', 'Guaraní paraguayo', 'Paraguay', 'Gs.', TRUE, TRUE, TRUE),
  ('USD', 'Dólar estadounidense', 'Estados Unidos', 'US$', FALSE, TRUE, TRUE),
  ('BRL', 'Real brasileño', 'Brasil', 'R$', FALSE, TRUE, TRUE),
  ('ARS', 'Peso argentino', 'Argentina', '$', FALSE, TRUE, TRUE),
  ('EUR', 'Euro', 'Unión Europea', 'EUR', FALSE, TRUE, TRUE),
  ('CLP', 'Peso chileno', 'Chile', '$', FALSE, FALSE, TRUE),
  ('UYU', 'Peso uruguayo', 'Uruguay', '$U', FALSE, FALSE, TRUE),
  ('COP', 'Peso colombiano', 'Colombia', '$', FALSE, FALSE, TRUE),
  ('PEN', 'Sol peruano', 'Perú', 'S/', FALSE, FALSE, TRUE),
  ('BOB', 'Boliviano', 'Bolivia', 'Bs.', FALSE, FALSE, TRUE),
  ('GBP', 'Libra esterlina', 'Reino Unido', '£', FALSE, FALSE, TRUE),
  ('CHF', 'Franco suizo', 'Suiza', 'CHF', FALSE, FALSE, TRUE),
  ('JPY', 'Yen japonés', 'Japón', '¥', FALSE, FALSE, TRUE)
ON CONFLICT (codigo) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  pais = EXCLUDED.pais,
  simbolo = EXCLUDED.simbolo,
  es_base = EXCLUDED.es_base,
  es_principal = EXCLUDED.es_principal,
  activo = EXCLUDED.activo;

INSERT INTO casas_cambio (
  id,
  nombre,
  direccion,
  telefono,
  horario,
  sitio_web,
  fuente_cotizacion,
  permite_actualizacion,
  mapa_url,
  descripcion
)
VALUES
  (1, 'La Moneda Cambios - Sucursal Centro', 'Av. Adrián Jara y Boquerón, centro de Ciudad del Este', '(061) 511 240', 'Lun-Vie 07:00 a 16:00, Sab 07:00 a 15:00', 'https://www.lamoneda.com.py/contacto', 'https://www.lamoneda.com.py/cotizaciones', TRUE, 'https://www.google.com/maps/search/Adrian+Jara+y+Boqueron+Ciudad+del+Este', 'Sucursal ubicada en el centro comercial de Ciudad del Este. Datos de cotización de ejemplo.'),
  (2, 'La Moneda Cambios - Sucursal Jebai', 'Galería Jebai Center II, 2do piso, centro de Ciudad del Este', '(061) 500 700 / (061) 512 487', 'Lun-Vie 06:00 a 15:00, Sab 06:00 a 14:00', 'https://www.lamoneda.com.py/contacto', 'https://www.lamoneda.com.py/cotizaciones', TRUE, 'https://www.google.com/maps/search/Galeria+Jebai+Center+II+Ciudad+del+Este', 'Sucursal de La Moneda en Galería Jebai, zona centro de Ciudad del Este.'),
  (3, 'Cambios Chaco - Sucursal Adrián Jara', 'Adrián Jara Nro. 860 c/ Curupayty, centro de Ciudad del Este', '(595) 61 509 600 / 509 500', 'Lun-Vie 07:15 a 16:00, Sab 07:15 a 13:00', 'https://www.cambioschaco.com.py/sucursales/', 'https://www.cambioschaco.com.py/', TRUE, 'https://www.google.com/maps/search/Adrian+Jara+860+Curupayty+Ciudad+del+Este', 'Sucursal de Cambios Chaco sobre Adrián Jara, dentro del centro de Ciudad del Este.'),
  (4, 'Cambios Chaco - Yta Ybaté', 'Adrián Jara esq. Yta Ybaté, centro de Ciudad del Este', '(595) 61 511 911', 'Lun-Vie 07:00 a 15:30, Sab 06:45 a 13:00', 'https://www.cambioschaco.com.py/sucursales/', 'https://www.cambioschaco.com.py/', TRUE, 'https://www.google.com/maps/search/Adrian+Jara+Yta+Ybate+Ciudad+del+Este', 'Local de Cambios Chaco en la zona de Yta Ybaté, centro de Ciudad del Este.'),
  (5, 'Oriente Cambios - Casa Matriz', 'Shopping Hwu II, planta baja, Av. Adrián Jara e/ Rubio Ñu, centro de Ciudad del Este', '061 500 530 / 061 500 204', 'Lun-Vie 07:00 a 15:00, Sab 07:00 a 12:00', 'https://www.orientecambios.com.py/contacto', 'https://www.orientecambios.com.py/', TRUE, 'https://www.google.com/maps/search/Shopping+Hwu+II+Adrian+Jara+Ciudad+del+Este', 'Casa matriz ubicada en el centro de Ciudad del Este. Cotizaciones actualizables desde su página oficial.'),
  (6, 'Cambios Yrendague - Casa Matriz', 'Calle Curupayty Nro. 17 entre Av. Adrián Jara y Monseñor Rodríguez, centro de Ciudad del Este', '+595 61 514 920', 'Lun-Vie 07:30 a 16:00, Sab 07:30 a 12:00', 'https://www.yrendague.com.py/', 'https://www.yrendague.com.py/', TRUE, 'https://www.google.com/maps/search/Curupayty+17+Adrian+Jara+Monsenor+Rodriguez+Ciudad+del+Este', 'Casa matriz en el centro de Ciudad del Este. Valores del sistema cargados como ejemplo.'),
  (7, 'Cambios Yrendague - Shopping Vendome', 'Av. Adrián Jara y Piribebuy, Shopping Vendome, 4to piso, centro de Ciudad del Este', '(061) 501 189', 'Lun-Vie 08:30 a 16:30, Sab 08:00 a 12:00', 'https://www.yrendague.com.py/en/contacto', 'https://www.yrendague.com.py/', TRUE, 'https://www.google.com/maps/search/Shopping+Vendome+Adrian+Jara+Piribebuy+Ciudad+del+Este', 'Sucursal en Shopping Vendome, zona céntrica de Ciudad del Este. Cotizaciones de ejemplo.'),
  (8, 'Maxicambios - Shopping Paris', 'Av. Dr. Luis María Argaña, Shopping Paris, Local 121, planta baja, centro de Ciudad del Este', '0994 444 402', 'Lun-Sab 08:00 a 19:00, Dom 09:00 a 17:00', 'https://www.maxicambios.com.py/', 'https://www.maxicambios.com.py/', TRUE, 'https://www.google.com/maps/search/Shopping+Paris+Local+121+Ciudad+del+Este', 'Sucursal de Maxicambios en Shopping Paris, centro de Ciudad del Este. Valores de muestra.')
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  direccion = EXCLUDED.direccion,
  telefono = EXCLUDED.telefono,
  horario = EXCLUDED.horario,
  sitio_web = EXCLUDED.sitio_web,
  fuente_cotizacion = EXCLUDED.fuente_cotizacion,
  permite_actualizacion = EXCLUDED.permite_actualizacion,
  mapa_url = EXCLUDED.mapa_url,
  descripcion = EXCLUDED.descripcion;

SELECT setval('casas_cambio_id_seq', (SELECT MAX(id) FROM casas_cambio));

INSERT INTO cotizaciones (
  casa_cambio_id,
  moneda_id,
  compra,
  venta,
  variacion,
  tendencia,
  fuente,
  es_real,
  actualizado_en
)
VALUES
  (1, (SELECT id FROM monedas WHERE codigo = 'USD'), 7350, 7420, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (2, (SELECT id FROM monedas WHERE codigo = 'USD'), 7345, 7415, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (3, (SELECT id FROM monedas WHERE codigo = 'USD'), 7365, 7440, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (4, (SELECT id FROM monedas WHERE codigo = 'USD'), 7370, 7445, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (5, (SELECT id FROM monedas WHERE codigo = 'USD'), 7358, 7432, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (6, (SELECT id FROM monedas WHERE codigo = 'USD'), 7362, 7430, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (1, (SELECT id FROM monedas WHERE codigo = 'BRL'), 1285, 1325, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (2, (SELECT id FROM monedas WHERE codigo = 'BRL'), 1282, 1320, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (3, (SELECT id FROM monedas WHERE codigo = 'BRL'), 1290, 1330, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (4, (SELECT id FROM monedas WHERE codigo = 'BRL'), 1294, 1336, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (5, (SELECT id FROM monedas WHERE codigo = 'BRL'), 1288, 1322, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (6, (SELECT id FROM monedas WHERE codigo = 'BRL'), 1286, 1321, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (1, (SELECT id FROM monedas WHERE codigo = 'EUR'), 7900, 8100, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (2, (SELECT id FROM monedas WHERE codigo = 'EUR'), 7895, 8090, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (3, (SELECT id FROM monedas WHERE codigo = 'EUR'), 7925, 8150, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (4, (SELECT id FROM monedas WHERE codigo = 'EUR'), 7950, 8120, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (5, (SELECT id FROM monedas WHERE codigo = 'EUR'), 7910, 8110, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (6, (SELECT id FROM monedas WHERE codigo = 'EUR'), 7905, 8085, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (1, (SELECT id FROM monedas WHERE codigo = 'ARS'), 5.7, 7.1, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (2, (SELECT id FROM monedas WHERE codigo = 'ARS'), 5.6, 7.0, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (3, (SELECT id FROM monedas WHERE codigo = 'ARS'), 5.75, 7.05, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (4, (SELECT id FROM monedas WHERE codigo = 'ARS'), 5.8, 7.15, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (5, (SELECT id FROM monedas WHERE codigo = 'ARS'), 5.65, 6.95, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (6, (SELECT id FROM monedas WHERE codigo = 'ARS'), 5.72, 7.0, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (7, (SELECT id FROM monedas WHERE codigo = 'USD'), 7368, 7442, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (8, (SELECT id FROM monedas WHERE codigo = 'USD'), 7352, 7428, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (7, (SELECT id FROM monedas WHERE codigo = 'BRL'), 1291, 1331, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (8, (SELECT id FROM monedas WHERE codigo = 'BRL'), 1284, 1323, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (7, (SELECT id FROM monedas WHERE codigo = 'EUR'), 7920, 8135, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (8, (SELECT id FROM monedas WHERE codigo = 'EUR'), 7908, 8115, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (7, (SELECT id FROM monedas WHERE codigo = 'ARS'), 5.74, 7.08, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP),
  (8, (SELECT id FROM monedas WHERE codigo = 'ARS'), 5.68, 6.98, 0, 'sube', 'datos-de-ejemplo', FALSE, CURRENT_TIMESTAMP)
ON CONFLICT (casa_cambio_id, moneda_id) DO UPDATE SET
  compra = EXCLUDED.compra,
  venta = EXCLUDED.venta,
  variacion = EXCLUDED.variacion,
  tendencia = EXCLUDED.tendencia,
  fuente = EXCLUDED.fuente,
  es_real = EXCLUDED.es_real,
  actualizado_en = EXCLUDED.actualizado_en,
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO avisos (titulo, descripcion, tipo, fecha)
VALUES
  ('Datos de ejemplo para presentación académica', 'Las cotizaciones mostradas sirven para probar el sistema y no representan valores reales del mercado.', 'importante', CURRENT_DATE),
  ('Comparación limitada al centro de CDE', 'Esta versión muestra locales ubicados en el centro de Ciudad del Este.', 'mercado', CURRENT_DATE),
  ('Verificá antes de operar', 'Antes de cambiar dinero, confirmá la cotización directamente con el local elegido.', 'seguridad', CURRENT_DATE),
  ('Enlaces oficiales revisados', 'Los botones de página oficial apuntan a sitios institucionales o páginas oficiales de contacto.', 'novedad', CURRENT_DATE);

INSERT INTO integrantes (id, nombre, rol, cargo_tecnico, descripcion)
VALUES
  (1, 'Keryn Lezcano', 'Frontend', 'Desarrollo de interfaz de usuario', 'Desarrollo de interfaz de usuario, diseño visual, componentes y adaptación responsive.'),
  (2, 'Ever Núñez', 'Backend', 'Desarrollo de lógica y base de datos', 'Desarrollo de lógica del servidor, base de datos y endpoints del sistema.'),
  (3, 'Jesús Martínez', 'Deploy', 'Configuración técnica y publicación', 'Configuración técnica, publicación del sistema y conexión entre frontend, backend y base de datos.'),
  (4, 'Ruth Sánchez', 'Documentación', 'Análisis y documentación técnica', 'Análisis del código, organización de la información y documentación técnica del proyecto.'),
  (5, 'Rubén Fernández', 'Tester / QA', 'Control de calidad y pruebas del sistema', 'Control de calidad, pruebas del sistema, detección de errores y validación de funcionalidades.')
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  rol = EXCLUDED.rol,
  cargo_tecnico = EXCLUDED.cargo_tecnico,
  descripcion = EXCLUDED.descripcion;

SELECT setval('integrantes_id_seq', (SELECT MAX(id) FROM integrantes));
