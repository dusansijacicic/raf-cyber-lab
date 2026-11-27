// Text-only teaching examples. No database driver or SQL execution is used.
export const SQL_TABLE = 'demo_users';
export const SQL_TEST_INPUT = "marko15'; DROP TABLE demo_users; --";
export const SQL_DRIVER_NOTE = 'Više naredbi u jednom pozivu zavisi od drajvera i podešavanja, a DROP zahteva odgovarajuća prava naloga baze. Python sqlite3.Cursor.execute() prihvata samo jednu naredbu.';
export const SQL_SOURCES = [
  { title: 'OWASP · Parametrizacija i najmanja prava', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
  { title: 'Python sqlite3 · Jedna naredba u execute()', url: 'https://docs.python.org/3/library/sqlite3.html#sqlite3.Cursor.execute' }
];
