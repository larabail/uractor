// const fs = require('fs');
// const admin = require('firebase-admin');
// var serviceAccount = require("./privateKey.json");

// var config = {
//     apiKey: "***REMOVED***",
//     authDomain: "actordb-cf981.firebaseapp.com",
//     projectId: "actordb-cf981",
//     databaseURL: "https://actordb-cf981.firebaseio.com",
//     appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
//     credential: admin.credential.cert(serviceAccount),
// };

// admin.initializeApp(config);
// const db = admin.firestore();
// const auth = admin.auth();
// db.settings({ timestampsInSnapshots: true });

// fs.readFile('./oscars_api.json', 'utf8', (err, data) => {
//     console.log("Reading...")
//     if (err) {
//         console.error('An error occurred:', err);
//     } else {
//         var oscars = JSON.parse(data);
//         var i = 0;
//         var writeData = function (i) {
//             console.log(Object.keys(oscars).length)
//             if (i < Object.keys(oscars).length) {
//                 let person = oscars[i];
//                 let id = person['tmdb_id'];
//                 let docId = `${id}`;
//                 db.collection('Oscars').doc(docId).set(person)
//                     .then(() => {
//                         console.log('Document successfully written!');
//                         setTimeout(function () {
//                             writeData(i + 1);
//                         }, 1000);
//                     })
//                     .catch((error) => {
//                         console.error('Error writing document: ', error);
//                     });
//             }
//         }
//         writeData(i);
//     }
// });

const fs = require('fs');
const fetch = require('node-fetch');
const admin = require('firebase-admin');
var serviceAccount = require("./privateKey.json");
const MOVE_API_LINK = "https://api.themoviedb.org/3/movie/";
const API_KEY_LINK = "?api_key=***REMOVED***"

var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
    credential: admin.credential.cert(serviceAccount),
};

admin.initializeApp(config);
const db = admin.firestore();
const auth = admin.auth();
db.settings({ timestampsInSnapshots: true });

oscars = {}
db.collection("Oscars").get().then(snapshot => {
    data3 = snapshot.docs
    data3.forEach(doc => {
        for (year in doc.data().oscars) {
            for (movie in doc.data().oscars[year]) {
                for (oscar in doc.data().oscars[year][movie]) {
                    // console.log(doc.data().oscars[year][movie].movie)
                    movie_title = doc.data().oscars[year][movie].movie
                    if (Object.keys(oscars).includes(movie_title)) {
                        oscars[movie_title]["Oscars"].push(doc.data().oscars[year][movie].oscar)
                    } else {
                        oscars[movie_title] = { "Oscars": [doc.data().oscars[year][movie].oscar,] }
                    }
                }
            }
        }
        oscars[doc.data().tmdb_id] = doc.data()
    });
});

fs.readFile('./movie_ids_07_29_2023.json', 'utf8', (err, data) => {
    console.log("Reading...")
    if (err) {
        console.error('An error occurred:', err);
    } else {
        data = data.split('\n')
        var i = 137776;
        var writeData = async function (i) {
            if (i < data.length) {
                if (data[i] != "") {
                    var json = JSON.parse(data[i]);
                    let title = json["original_title"]
                    let id = json["id"]
                    let docId = `${id}-${title.replaceAll(/[^a-zA-Z\d\s']/g, '').replaceAll("'", "").replaceAll(" ", "-")}`;
                    // movieToAdd = { id: id, title: title }
                    let response = await fetch(`${MOVE_API_LINK}${docId}${API_KEY_LINK}`);
                    let data2 = await response.json();
                    let imdb_id = data2["imdb_id"]
                    if (Object.keys(oscars).includes(data2["title"])) {
                        data2["oscars"] = oscars[data2["title"]]
                    } else {
                        data2["oscars"] = { "Oscars": null }
                    }
                    let imdbData = null;
                    if (imdb_id != null) {
                        let responseOmdb = await fetch('https://www.omdbapi.com/?i=' + imdb_id + '&apikey=768d2cf9')
                        try {
                            imdbData = await responseOmdb.json()
                        } catch {
                            imdbData = null
                        }
                    }
                    data2["imdb_data"] = imdbData;
                    await db.collection('AllMovies').doc(docId).set(data2).then(() => {
                        writeData(i + 1);
                        console.log(`${i}/${data.length} - ${docId}`)
                    })
                        .catch((error) => {
                            console.error('Error writing document: ', error);
                        });
                }
            }
        }
        writeData(i);
    }
});
