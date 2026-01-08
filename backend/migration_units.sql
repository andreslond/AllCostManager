-- Migration to add default units
INSERT INTO ar_costing.units (name, symbol) VALUES
('Kilogram', 'kg'),
('Gramo', 'grs'),
('Litro', 'l'),
('Mililitro', 'mL'),
('Unidad', 'und'),
('Libra', 'lb'),
('Ounce', 'oz')
('Metro', 'mts')
ON CONFLICT (name) DO NOTHING;