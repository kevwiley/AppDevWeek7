const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./university.db');
console.log("Connected to SQLite Database");

//creates table
db.run(`
    CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseCode TEXT,
    title TEXT,
    credits INTEGER,
    description TEXT,
    semester TEXT
    )`, (err) => { //checks and handles errors before giving message
        if (err) {
            console.log("Error During Table Creation", err.message);
        } else {
            console.log('Courses Table Created');
        }
    }
);


db.close();