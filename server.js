const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const app = express();
const port = 3000;

app.use(express.json());

app.listen(port, () => {
    console.log(`Menu API Server running at http://localhost:${port} `);
});

const db = new sqlite3.Database('university.db');

app.get('/api/courses', (req, res) => { //gets all data from the database
    db.all('SELECT * FROM courses', (err, rows) => {
        if (err){ //checks if error occurs and logs to console, return status
            console.error(err);
            return res.status(500).json({ error: "Database GET error"});
        }
        res.status(200).json(rows); //returns status 200 ok and all data
    });
});

app.get('/api/courses/:id', (req, res) => {
    const id = req.params.id;//gets id

    if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID Format"}); //returns error if id format isnt valid
    }

    db.get('SELECT * FROM courses WHERE id = ?', [id], (err, row) => { //find row matching id
        if (err) { //checks for errors
            console.error(err);
            return res.status(500).json({ error: "Database GET error"})
        }

        if (!row) {
            return res.status(404).json({ error: "Course not found"});
        }

        res.status(200).json(row);
    });
});


app.post('/api/courses', (req, res) => {
    const { courseCode, title, credits, description, semester } = req.body;

    if (!courseCode || !title || !credits || !semester) { //checks that there are no missing entires
        return res.status(400).json({ error: "Missing Entries"});

    }

    db.run(`INSERT INTO courses (courseCode, title, credits, description, semester) VALUES (?, ?, ?, ?, ?)`,
        [courseCode, title, credits, description, semester], //safely handles inputted values
        function(err) {
            if (err) { //handles errors
                console.error(err);
                return res.status(500).json({ error: "Database POST error"})
            }
            res.status(201).json({ id: this.lastID});
        }
    );
});

app.put('/api/courses/:id', (req, res) => {
    const id = req.params.id;
    const { courseCode, title, credits, description, semester } = req.body;

    if (isNaN(id)) { //check for valid id format
        return res.status(400).json({ error: "Invalid ID Format"});
    }

    if (!courseCode || !title || !credits || !semester) { //check for missing entries
        return res.status(400).json({ error: "Missing Entries"});
    }

    db.run(`UPDATE courses SET courseCode = ?, title = ?, credits = ?, description = ?, semester = ? WHERE id = ?`,
        [courseCode, title, credits, description, semester, id], //safely handles inputs
        function(err) { //handles errors
            if (err) {
                console.error(err);
                return res.status(500).json({ error: " Database PUT error"});
            }

            if (this.changes === 0) { //checks if update occured
                return res.status(404).json({ error: "Course not found"});
            }

            res.status(200).json({message: "Course Updated"});
        }
    );
});

app.delete('/api/courses/:id', (req, res) => {
    const id = req.params.id;

    if (isNaN(id)) { //checks id format
        return res.status(400).json({ error: "Invalid ID Format"});
    }

    db.run(`DELETE FROM courses WHERE id = ?`, [id],
        function(err) {
            if (err) { //handles errors
                console.error(err);
                return res.status(500).json({ error: "Database DELETE error"});
            }

            if (this.changes === 0) { //checks if row was deleted
                return res.status(404).json({ error: "Course not found"});
            }

            res.status(200).json({ message: "Course Deleted"});
        }
    );
});

module.exports = app;