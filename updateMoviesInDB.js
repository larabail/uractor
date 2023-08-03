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
                    if (Object.keys(oscars).includes(movie_title) && !oscars[movie_title].includes(doc.data().oscars[year][movie].oscar)) {
                        // console.log(movie_title, oscars[movie_title]["Oscars"], doc.data().oscars[year][movie].oscar, oscars[movie_title]["Oscars"].includes(doc.data().oscars[year][movie].oscar))
                        oscars[movie_title].push(doc.data().oscars[year][movie].oscar)
                    } else if (!Object.keys(oscars).includes(movie_title)) {
                        oscars[movie_title] = [doc.data().oscars[year][movie].oscar,]
                    }
                }
            }
        }
        oscars[doc.data().tmdb_id] = doc.data()
    });
});

db.collection('AllMovies').get().then(async (snapshot) => {
    let documents = snapshot.docs;

    // determine the batch size
    const batchSize = 100; // adjust this based on what your system can handle

    for (let i = 0; i < documents.length; i += batchSize) {
        // create a batch of promises
        let batch = documents.slice(i, i + batchSize).map(async (movie) => {
            let movieData = movie.data();
            let searchTerm = movie.id;
            if (!Object.keys(movieData).includes("oscars") || Object.keys(movieData).includes("status_code")) {
                let response = await fetch(`${MOVE_API_LINK}${searchTerm}${API_KEY_LINK}`);
                let data = await response.json();
                let imdb_id = data["imdb_id"]
                if (Object.keys(oscars).includes(data["title"])) {
                    console.log(oscars[data["title"]])
                    data["oscars"] = oscars[data["title"]]
                } else {
                    console.log("No Oscars")
                    data["oscars"] = { "Oscars": null }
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
                data["imdb_data"] = imdbData;
                await db.collection('AllMovies').doc(searchTerm).set(data)
            }
        });

        // execute all promises in the batch and wait for them to complete before continuing
        await Promise.all(batch);
    }
});
