import './loadEnv.js';
import mongoose from 'mongoose';

let connectionPromise;

function atlasUri() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error('Set MONGODB_URI in backend/.env or the process environment.');
  if (uri.includes('<') || uri.includes('>')) {
    throw new Error('MONGODB_URI still contains placeholder values. Replace them with your Atlas connection details.');
  }

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error('MONGODB_URI is not a valid MongoDB Atlas connection string.');
  }

  if (parsed.protocol !== 'mongodb+srv:' || !parsed.hostname.toLowerCase().endsWith('.mongodb.net')) {
    throw new Error('MONGODB_URI must use an Atlas mongodb+srv:// URI with a .mongodb.net hostname.');
  }
  return uri;
}

function connectionFailureMessage(error) {
  const code = String(error?.code ?? '').toUpperCase();
  const codeName = String(error?.codeName ?? '');
  const message = String(error?.message ?? '');

  if (code === '18' || codeName === 'AuthenticationFailed' || /\b(bad auth|authentication failed)\b/i.test(message)) {
    return 'MongoDB Atlas authentication failed. Check the Atlas database username/password and URL-encode special characters.';
  }
  if (['EBADNAME', 'ENOTFOUND', 'EAI_AGAIN', 'ESERVFAIL'].includes(code) || /\b(querysrv|dns lookup|srv record)\b/i.test(message)) {
    return 'MongoDB Atlas DNS lookup failed. Check the cluster hostname in backend/.env and confirm DNS access.';
  }
  if (['ETIMEOUT', 'ETIMEDOUT', 'ESOCKETTIMEDOUT', 'ECONNREFUSED', 'ECONNRESET', 'ENETUNREACH', 'EHOSTUNREACH'].includes(code)
      || /\b(etimeout|etimedout|esockettimedout|econnrefused|econnreset|enetunreach|ehostunreach|timed out|timeout|server selection)\b/i.test(message)) {
    return 'Could not reach MongoDB Atlas. Check the Atlas IP access list, firewall/outbound network rules, and cluster availability.';
  }
  return 'MongoDB Atlas connection failed. Check the connection settings in backend/.env and Atlas cluster availability.';
}

export function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (connectionPromise) return connectionPromise;

  const uri = atlasUri();
  connectionPromise = mongoose.connect(uri, { dbName: 'recyclehub' })
    .then((connection) => {
      console.log('MongoDB Atlas connected to database "recyclehub".');
      return connection;
    })
    .catch((error) => {
      connectionPromise = undefined;
      throw new Error(connectionFailureMessage(error));
    });
  return connectionPromise;
}
