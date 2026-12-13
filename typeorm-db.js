const { createConnection, EntitySchema } = require('typeorm');
const Users = require('./entity/Users');

async function initializeUsers() {
  const { MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD } = process.env;
  if (!MYSQL_USER || !MYSQL_PASSWORD) {
    console.warn('Set MYSQL_USER and MYSQL_PASSWORD to enable /users.');
    return null;
  }

  const connection = await createConnection({
    name: 'mysql',
    type: 'mysql',
    host: MYSQL_HOST || 'localhost',
    port: 3306,
    username: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: 'acme',
    synchronize: true,
    logging: false,
    entities: [new EntitySchema(Users)],
  });

  const repo = connection.getRepository('Users');
  if (await repo.count() === 0) {
    await repo.insert([
      { name: 'Liran', address: 'IL', role: 'user' },
      { name: 'Simon', address: 'UK', role: 'admin' },
    ]);
  }
  return repo;
}

module.exports = initializeUsers().catch(() => {
  console.error('Could not initialize the MySQL users database.');
  return null;
});
