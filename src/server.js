const app = require('./app');
require('dotenv').config();

const PORT = process.env.PORT || 3000;

const { testConnection, initializeDatabase } = require('./config/database');

(async () => {
  await testConnection();
  await initializeDatabase();
})();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});