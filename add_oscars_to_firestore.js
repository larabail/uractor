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
const readline = require('readline');
const fetch = require('node-fetch');
const admin = require('firebase-admin');
var serviceAccount = require("./privateKey.json");
const MOVE_API_LINK = "https://api.themoviedb.org/3/movie/";
const API_KEY_LINK = "?api_key=***REMOVED***"
const PROVIDERS_LINK = "/watch/providers?api_key=***REMOVED***"

var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    databaseURL: "https://actordb-cf981-default-rtdb.firebaseio.com/",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
    credential: admin.credential.cert(serviceAccount),
};

admin.initializeApp(config);
const db = admin.firestore();
const auth = admin.auth();
db.settings({ timestampsInSnapshots: true });

// oscars = {}
// db.collection("Oscars").get().then(snapshot => {
//     data3 = snapshot.docs
//     data3.forEach(doc => {
//         for (year in doc.data().oscars) {
//             for (movie in doc.data().oscars[year]) {
//                 for (oscar in doc.data().oscars[year][movie]) {
//                     // console.log(doc.data().oscars[year][movie].movie)
//                     movie_title = doc.data().oscars[year][movie].movie
//                     if (Object.keys(oscars).includes(movie_title) && !oscars[movie_title].includes(doc.data().oscars[year][movie].oscar)) {
//                         // console.log(movie_title, oscars[movie_title]["Oscars"], doc.data().oscars[year][movie].oscar, oscars[movie_title]["Oscars"].includes(doc.data().oscars[year][movie].oscar))
//                         oscars[movie_title].push(doc.data().oscars[year][movie].oscar)
//                     } else if (!Object.keys(oscars).includes(movie_title)) {
//                         oscars[movie_title] = [doc.data().oscars[year][movie].oscar,]
//                     }
//                 }
//             }
//         }
//         oscars[doc.data().tmdb_id] = doc.data()
//     });
// });

// larasSeenMovies = []

// db.collection("uDRxTDUNpTNqb24m7wIZHix5u893").doc("Movies").get().then(async snapshot => {
//     larasSeenMovies = snapshot.data()["Seen"];
//     doc = db.collection('ExploreMovies').doc("MoviesExplore").set({"Ids": []})
//     moviestoAdd = [];
//     for (movie in larasSeenMovies) {
//         let id = larasSeenMovies[movie]
//         // movieToAdd = { id: id, title: title }
//         let response = await fetch(`${MOVE_API_LINK}${id}${API_KEY_LINK}`);
//         let data2 = await response.json();
//         // let imdb_id = data2["imdb_id"]
//         // if (Object.keys(oscars).includes(data2["title"])) {
//         //     data2["oscars"] = oscars[data2["title"]]
//         // } else {
//         //     data2["oscars"] = { "Oscars": null }
//         // }
//         // let imdbData = null;
//         // if (imdb_id != null) {
//         //     let responseOmdb = await fetch('https://www.omdbapi.com/?i=' + imdb_id + '&apikey=768d2cf9')
//         //     try {
//         //         imdbData = await responseOmdb.json()
//         //     } catch {
//         //         imdbData = null
//         //     }
//         // }
//         // data2["imdb_data"] = imdbData;
//         // console.log(`${movie}/${larasSeenMovies.length}`)
//         title = data2["title"]
//         title = title.replaceAll(/[^a-zA-Z\d\s']/g, '').replaceAll("'", "").replaceAll(" ", "-")
//         // watch = (MOVE_API_LINK + id + '-' + title.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + PROVIDERS_LINK);
//         // let watchProvidersResponse = await fetch(watch);
//         // let providersData = await watchProvidersResponse.json();
//         // data2["providers"] = providersData.results
//         // docId = `${id}-${title.replaceAll(/[^a-zA-Z\d\s']/g, '').replaceAll("'", "").replaceAll(" ", "-")}`
//         moviestoAdd.push(`${id}-${title}`);
//         doc = db.collection('ExploreMovies').doc("MoviesExplore")
//         doc.update({"Ids": moviestoAdd})
//     }
// });

// fs.readFile('./movie_ids_07_29_2023.json', 'utf8', (err, data) => {
//     console.log("Reading...")
//     if (err) {
//         console.error('An error occurred:', err);
//     } else {
//         data = data.split('\n')
//         var i = 771589;
//         var writeData = async function (i) {
//             if (i > data.length / 2) {
//                 if (data[i] != "") {
//                     var json = JSON.parse(data[i]);
//                     let title = json["original_title"]
// let id = json["id"]
// let docId = `${id}-${title.replaceAll(/[^a-zA-Z\d\s']/g, '').replaceAll("'", "").replaceAll(" ", "-")}`;
// // movieToAdd = { id: id, title: title }
// let response = await fetch(`${MOVE_API_LINK}${docId}${API_KEY_LINK}`);
// let data2 = await response.json();
// let imdb_id = data2["imdb_id"]
// if (Object.keys(oscars).includes(data2["title"])) {
//     data2["oscars"] = oscars[data2["title"]]
// } else {
//     data2["oscars"] = { "Oscars": null }
// }
// let imdbData = null;
// if (imdb_id != null) {
//     let responseOmdb = await fetch('https://www.omdbapi.com/?i=' + imdb_id + '&apikey=768d2cf9')
//     try {
//         imdbData = await responseOmdb.json()
//     } catch {
//         imdbData = null
//     }
// }
// data2["imdb_data"] = imdbData;
// await db.collection('AllMovies').doc(docId).set(data2).then(() => {
//     writeData(i - 1);
//     console.log(`${i}/${data.length} - ${docId}`)
// })
//     .catch((error) => {
//         console.error('Error writing document: ', error);
//     });
//                 }
//             }
//         }
//         writeData(i);
//     }
// });


// allMovies = {}
// db.collection('AllMovies').get().then(async (snapshot) => {
//     let documents = snapshot.docs;
//     for (i = 0; i < documents.length; i++) {
//         dataInDoc = documents[i].data()
//         imdbRating = dataInDoc["imdb_data"] != null ? dataInDoc["imdb_data"]["imdbRating"] : 0
//         adultMovie = dataInDoc["adult"]
//         originalTitle = dataInDoc["original_title"]
//         if (!adultMovie && Object.keys(dataInDoc).includes("id") && dataInDoc["id"].toString().length < 4) {
//             if (Object.keys(allMovies).includes(dataInDoc["id"].toString().length.toString())) {
//                 allMovies[dataInDoc["id"].toString().length.toString()].push(documents[i].id)
//             } else {
//                 console.log(dataInDoc["id"].toString().length.toString())
//                 allMovies[dataInDoc["id"].toString().length.toString()] = [documents[i].id,]
//             }
//         } else if (!adultMovie && Object.keys(dataInDoc).includes("id") && dataInDoc["id"].toString().length >= 4) {
//             if (Object.keys(allMovies).includes(`${dataInDoc["id"].toString()[0]}-${dataInDoc["id"].toString()[1]}-${dataInDoc["id"].toString()[2]}`)) {
//                 allMovies[`${dataInDoc["id"].toString()[0]}-${dataInDoc["id"].toString()[1]}-${dataInDoc["id"].toString()[2]}`].push(documents[i].id)
//             } else {
//                 console.log(`${dataInDoc["id"].toString()[0]}-${dataInDoc["id"].toString()[1]}-${dataInDoc["id"].toString()[2]}`)
//                 allMovies[`${dataInDoc["id"].toString()[0]}-${dataInDoc["id"].toString()[1]}-${dataInDoc["id"].toString()[2]}`] = [documents[i].id,]
//             }
//         }
//     }
//     for (key in Object.keys(allMovies)) {
//         db.collection("AllMoviesIds").doc(`Ids-${Object.keys(allMovies)[key]}`).set({ "ids": allMovies[Object.keys(allMovies)[key]] });
//     }
// })

// allIds = []
// db.collection('AllMoviesIds').get().then(async (snapshot) => {
//     let documents = snapshot.docs;
//     for (i = 0; i < documents.length; i++) {
//         allIds.push(documents[i].id)
//     }
//     db.collection("AllMoviesIds").doc(`AllIds`).set({ "docIds": allIds});
// })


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

fs.readFile('./movie_ids_07_29_2023.json', 'utf8', (err, data) => {
    console.log("Reading...")
    if (err) {
        console.error('An error occurred:', err);
    } else {
        data = data.split('\n')
        // var i = 771589;
        var i = data.length - 2;
        var writeData = async function () {
            for (i; i > data.length / 2; i--) {
                if (data[i] != "") {
                    var json = JSON.parse(data[i]);
                    let title = json["original_title"]
                    let id = json["id"]
                    let docId = `${id}-${title.replaceAll(/[^a-zA-Z\d\s']/g, '').replaceAll("'", "").replaceAll(" ", "-")}`;
                    // movieToAdd = { id: id, title: title }
                    let response = await fetch(`${MOVE_API_LINK}${docId}${API_KEY_LINK}`);
                    let data2 = await response.json();
                    let imdb_id = data2["imdb_id"]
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
                    if (Object.keys(oscars).includes(data2["title"])) {
                        data2["oscars"] = oscars[data2["title"]]
                    } else {
                        data2["oscars"] = { "Oscars": null }
                    }
                    const dbRef = admin.database().ref(`allMovies/${docId}`);

                    dbRef.set(data2)
                        .then(() => {
                            console.log('Data successfully written to the database.');
                            console.log(`${i}/${data.length} - ${docId}`)
                            // writeData(i + 1);
                        })
                        .catch((error) => {
                            console.error('Error writing data:', error);
                        });
                    // await db.collection('AllMovies').doc(docId).set(data2).then(() => {
                    //     writeData(i - 1);
                    //     console.log(`${i}/${data.length} - ${docId}`)
                    // })
                    //     .catch((error) => {
                    //         console.error('Error writing document: ', error);
                    //     });
                }
            }
        }
        writeData();
    }
});