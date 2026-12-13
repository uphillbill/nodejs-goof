var mongoose = require('mongoose');
var cfenv = require("cfenv");
var Schema = mongoose.Schema;
const { ADMIN_USERNAME, hashPassword } = require('./service/adminService');

var Todo = new Schema({
  content: Buffer,
  updated_at: Date,
});

mongoose.model('Todo', Todo);

const User = mongoose.model('User', new Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
}));

// CloudFoundry env vars
var mongoCFUri = cfenv.getAppEnv().getServiceURL('goof-mongo');

// Default Mongo URI is local
const DOCKER = process.env.DOCKER
if (DOCKER === '1') {
  var mongoUri = 'mongodb://goof-mongo/express-todo';
} else {
  var mongoUri = 'mongodb://localhost/express-todo';
}


// CloudFoundry Mongo URI
if (mongoCFUri) {
  mongoUri = mongoCFUri;
} else if (process.env.MONGOLAB_URI) {
  // Generic (plus Heroku) env var support
  mongoUri = process.env.MONGOLAB_URI;
} else if (process.env.MONGODB_URI) {
  // Generic (plus Heroku) env var support
  mongoUri = process.env.MONGODB_URI;
}

mongoose.connect(mongoUri);

async function configureAdmin() {
  if (!process.env.ADMIN_PASSWORD) return true;

  const passwordHash = await hashPassword(process.env.ADMIN_PASSWORD);
  // Remove the legacy plaintext field in the same write that sets the new hash.
  await User.update(
    { username: ADMIN_USERNAME },
    { $set: { passwordHash }, $unset: { password: 1 } },
    { upsert: true, strict: false }
  ).exec();
  return true;
}

exports.adminReady = configureAdmin().catch(() => {
  console.error('Could not initialize the admin account.');
  return false;
});
