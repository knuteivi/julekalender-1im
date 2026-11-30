const http = require('http');
const url = require('url');
const fs = require('fs');
const express = require('express')
const app = express();
const port = 5000;
const mysql = require('mysql');
const config = require('./config.json');
const formidable = require("formidable")
const path = require("path")
app.use('/julekalender-1im/Julekalender/static', express.static('Public'));

app.set('views', path.join(__dirname, '/views'));
//app.set('views', './views');
app.set('view engine', 'ejs');

const con = mysql.createConnection({
  host: config.HOST,
  user: config.USER,
  password: config.PASSWORD,
  database: config.DB
});
con.connect(function (err) {
  /*if (err) throw err;
  con.query("DROP TABLE Kalender_1IM",function (err, result) {
    if (err) throw err;
      console.log((result))
  })
  con.query("CREATE TABLE Kalender_1IM (dato INT, Bilde VARCHAR(255), Tittel VARCHAR(255), Innhold TEXT, Filnavn VARCHAR(255))",function (err, result) {
    if (err) throw err;
      console.log((result))
  })
  con.query("INSERT INTO Kalender_1IM VALUES (DATO-SOM-INT(1-24), 'BILDE-REF-TIL-KALENDER', 'TITTEL', 'INNHOLD', 'FILNAVN-TIL-LUKE-SIDE')",function (err, result) {
    if (err) throw err;
      console.log((result))
  });
  con.query("DESCRIBE Kalender_1IM", function (err, result) {
    if (err) throw err;
    console.log((result))
  })*/
});

app.post('/julekalender-1im/download', function (req, res) {
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    if (err || fields.field === '') {
      return res.redirect("back")
    }
    let file = `${__dirname}/Public/uploaded/${fields.field}`;
    res.download(file);
  })
});
app.get('/julekalender-1im/adminadminadmin', function (req, res) {
  res.render('form', {
    data: fs.readdirSync(`${__dirname}/Public/uploaded/`)
  })
});
app.get('/julekalender-1im', function (req, res) {
  con.query("SELECT * FROM Kalender_1IM ORDER BY dato ASC", function (err, pages) {
    if (err) return res.status(404).send("Fant ikke innhold");
    res.render('Calendar', {
      data: pages.filter(todaydate)
    })
  });
});

function todaydate(page) {
	let datoen = new Date();
	console.log("Maaned: " + datoen.getMonth());
	if (datoen.getMonth() == 11){
		  return page.dato <= new Date().getDate();
	}
	else if(datoen.getMonth() < 7){
		return page.dato <= 30;
	}
	else{
		return page.dato <= 0;
	}
}
app.post('/julekalender-1im/fileupload', function (req, res) {
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    if (err || files.filetoupload.originalFilename === '') return res.redirect('/julekalender-1im/upload');
    var oldpath = files.filetoupload.filepath;
    var ext = files.filetoupload.originalFilename.split(".");
    var newpath = `${__dirname}/Public/uploaded/${fields.refname}.${ext[ext.length-1]}`;
    if (fields.refname === '') newpath = `${__dirname}/Public/uploaded/${files.filetoupload.originalFilename}`;
    fs.rename(oldpath, newpath, function (err) {
      if (err) {
		return res.status(404).send("Noe gikk galt, men hvordan fikk du til at det skjedde <i>her</i>???");
      }
	  res.redirect('/julekalender-1im/admin')
    })
  })
})
app.get('/julekalender-1im/Luke', function (req, resp) {
	let datoen = new Date();
    con.query("SELECT * FROM Kalender_1IM WHERE dato=?", [parseInt(url.parse(req.url, true).query.nr)], function (err, res) {
      if (err || parseInt(url.parse(req.url, true).query.nr)<= 0 || parseInt(url.parse(req.url, true).query.nr)>= 25) return resp.status(404).send("Denne luken finnes ikke");
      if(parseInt(url.parse(req.url, true).query.nr) <= datoen.getDate() || datoen.getMonth() < 7) {
      resp.render('Entry', {
        data: res[0]
      });
    } else {
      return resp.status(404).send("Denne luken er ikke åpen ennå")
    }});
  });
app.post('/julekalender-1im/addtodb', function (req, resp) {
  form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    resp.redirect("/julekalender-1im/admin");

    con.query("UPDATE Kalender_1IM SET Bilde = ?, Tittel=?, Innhold=?,Filnavn=? WHERE dato=?", [fields.Img, fields.Title, fields.Content, fields.files.toString(), parseInt(fields.Date)], function (err, res) {
      if (err) return resp.status(404).send("Noe gikk galt :(");
      if (res.affectedRows === 0) {
        con.query("INSERT INTO Kalender_1IM VALUES (?,?,?,?,?)", [parseInt(fields.Date), fields.Img, fields.Title, fields.Content, fields.files.toString()], function (err2, res2) {
          if (err2) return resp.status(404).send("Noe gikk galt :'(");
        })
      }
    });
  })
});
app.get('/julekalender-1im/AboutMe', function (req, resp) {
  resp.redirect('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
})
app.listen(port, () => console.log(port))