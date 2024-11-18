// const fs = require('fs');
const fetch = require('node-fetch');
const admin = require('firebase-admin');
var serviceAccount = require("./privateKey.json");
const MOVE_API_LINK = "https://api.themoviedb.org/3/movie/";
const API_KEY_LINK = "?api_key=***REMOVED***"
const fs = require('fs').promises;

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

// db.collection('AllMovies').get().then(async (snapshot) => {
//     let documents = snapshot.docs;

//     // determine the batch size
//     const batchSize = 100; // adjust this based on what your system can handle

//     for (let i = 0; i < documents.length; i += batchSize) {
//         // create a batch of promises
//         let batch = documents.slice(i, i + batchSize).map(async (movie) => {
//             let movieData = movie.data();
//             let searchTerm = movie.id;
//             if (!Object.keys(movieData).includes("oscars") || Object.keys(movieData).includes("status_code")) {
//                 let response = await fetch(`${MOVE_API_LINK}${searchTerm}${API_KEY_LINK}`);
//                 let data = await response.json();
//                 let imdb_id = data["imdb_id"]
//                 if (Object.keys(oscars).includes(data["title"])) {
//                     console.log(oscars[data["title"]])
//                     data["oscars"] = oscars[data["title"]]
//                 } else {
//                     console.log("No Oscars")
//                     data["oscars"] = { "Oscars": null }
//                 }
//                 let imdbData = null;
//                 if (imdb_id != null) {
//                     let responseOmdb = await fetch('https://www.omdbapi.com/?i=' + imdb_id + '&apikey=768d2cf9')
//                     try {
//                         imdbData = await responseOmdb.json()
//                     } catch {
//                         imdbData = null
//                     }
//                 }
//                 data["imdb_data"] = imdbData;
//                 await db.collection('AllMovies').doc(searchTerm).set(data)
//             }
//         });

//         // execute all promises in the batch and wait for them to complete before continuing
//         await Promise.all(batch);
//     }
// });

// async function addUsernameField() {
//     try {
//         // Fetch all collections
//         const collections = await db.listCollections();

//         // Iterate over each collection
//         for (const collection of collections) {
//             if (collection.id != "Actors" && collection.id != "AllMovies" && collection.id != "AllMoviesIds" && collection.id != "ExploreMovies" && collection.id != "Oscars") {
//                 // Fetch all documents from the current collection
//                 const snapshot = await collection.get();

//                 // Iterate over each document
//                 for (const doc of snapshot.docs) {

//                     // Check if the 'Settings' document exists
//                     const settingsDocRef = collection.doc('Friends');
//                     const settingsDoc = await settingsDocRef.get();

//                     if (settingsDoc.exists) {
//                         // Check if the 'username' field exists
//                         const data = settingsDoc.data();
//                         if (data && !data.hasOwnProperty('friends')) {
//                             // Add the 'username' field initialized to an empty string
//                             await settingsDocRef.update({ friends: [] });
//                             console.log(`Added friends field to document Friends in collection ${collection.id}`);
//                         }
//                     }
//                 }
//             }
//         }
//         console.log('Operation completed');
//     } catch (error) {
//         console.error('Error updating documents:', error);
//     } finally {
//         // Close the app
//         admin.app().delete();
//     }
// }

// addUsernameField();

function generateRandomUsername() {
    // Implement your random username generation logic here
    return 'user' + Math.floor(Math.random() * 1000000);
}

async function addUsernameField() {
    try {
        // Fetch all collections
        const collections = await db.listCollections();

        // Iterate over each collection
        for (const collection of collections) {
            const excludedCollections = ["Actors", "AllMovies", "AllMoviesIds", "ExploreMovies", "Oscars"];
            if (!excludedCollections.includes(collection.id)) {
                // Fetch all documents from the current collection
                const snapshot = await collection.get();

                // Iterate over each document
                for (const doc of snapshot.docs) {
                    // Check if the 'Settings' document exists
                    const settingsDocRef = collection.doc('Settings');
                    const settingsDoc = await settingsDocRef.get();

                    if (settingsDoc.exists) {
                        // Check if the 'username' field exists and is empty
                        const data = settingsDoc.data();
                        if (data && data.hasOwnProperty('username') && data.username === "") {
                            let isUnique = false;
                            let newUsername;

                            // Ensure the generated username is unique
                            while (!isUnique) {
                                newUsername = generateRandomUsername();
                                const usernameDocs = await db.collection('usernames').where('username', '==', newUsername).get();
                                isUnique = usernameDocs.empty;
                            }

                            // Update the 'username' field with the new unique username
                            await settingsDocRef.update({ username: newUsername });
                            await db.collection('usernames').add({ username: newUsername });

                            console.log(`Updated username field for document Friends in collection ${collection.id}`);
                        }
                    }
                }
            }
        }
        console.log('Operation completed');
    } catch (error) {
        console.error('Error updating documents:', error);
    } finally {
        // Close the app
        admin.app().delete();
    }
}

// addUsernameField();

// async function addUidToUsernames() {
//     try {
//         // Fetch all documents from the 'usernames' collection
//         const usernamesSnapshot = await db.collection('usernames').get();

//         // Iterate over each document in 'usernames'
//         for (const usernameDoc of usernamesSnapshot.docs) {
//             const usernameData = usernameDoc.data();
//             const username = usernameData.username;

//             // Query all collections to find the matching username
//             const collections = await db.listCollections();
//             for (const collection of collections) {
//                 const settingsDoc = await collection.doc('Settings').get();
//                 const settingsData = settingsDoc.data();

//                 if (settingsData && settingsData.username === username) {
//                     // Update the 'usernames' document with the UID (collection ID)
//                     await db.collection('usernames').doc(usernameDoc.id).update({
//                         uid: collection.id,
//                     });
//                     console.log(`Updated UID for username: ${username}`);
//                     break;
//                 }
//             }
//         }

//         console.log('Operation completed');
//     } catch (error) {
//         console.error('Error updating documents:', error);
//     } finally {
//         // Close the app
//         admin.app().delete();
//     }
// }

// addUidToUsernames();


async function addFriendRequests() {
    try {
        // Fetch all collections
        const collections = await db.listCollections();

        // Iterate over each collection
        for (const collection of collections) {
            const excludedCollections = ["Actors", "AllMovies", "AllMoviesIds", "ExploreMovies", "Oscars"];
            if (!excludedCollections.includes(collection.id)) {
                // Fetch all documents from the current collection
                const settingsDocRef = collection.doc('Friends');
                const settingsDoc = await settingsDocRef.get();

                if (settingsDoc.exists) {
                    // Check if the 'username' field exists and is empty
                    const data = settingsDoc.data();
                    if (data && data.hasOwnProperty('friends')) {
                        await settingsDocRef.collection('FriendRequests').add({});
                        console.log(`Updated friendrequests field for document Friends in collection ${collection.id}`);
                    }
                }

            }
        }
        console.log('Operation completed');
    } catch (error) {
        console.error('Error updating documents:', error);
    } finally {
        // Close the app
        admin.app().delete();
    }
}


// addFriendRequests();


const axios = require('axios');
async function modifyCalendar() {
    try {
        const collections = await db.listCollections();

        for (const collection of collections) {
            const excludedCollections = ["Actors", "AllMovies", "AllMoviesIds", "ExploreMovies", "Oscars"];
            if (!excludedCollections.includes(collection.id)) {
                const calendarDocRef = collection.doc('Calendar');
                const calendarDoc = await calendarDocRef.get();

                if (calendarDoc.exists) {
                    const calendarData = calendarDoc.data();
                    const updatedCalendarData = {};
                    console.log(calendarData)
                    if (Object.keys(calendarData).length != 0) {
                        for (const date in calendarData) {
                            const movies = calendarData[date];
                            const updatedMovies = [];

                            for (const movie of movies) {
                                const movieId = movie.id;
                                // const movieTitle = movie.title;

                                // Fetch movie details from TMDb API
                                const tmdbResponse = await axios.get(`https://api.themoviedb.org/3/movie/${movieId}${API_KEY_LINK}`);
                                const tmdbData = tmdbResponse.data;

                                let runtime = tmdbData.runtime;

                                // If runtime is not available, fetch from OMDB API
                                const omdbResponse = await axios.get(`http://www.omdbapi.com/?i=${tmdbData["imdb_id"]}&apikey=768d2cf9`);
                                const omdbData = omdbResponse.data;
                                rating = parseFloat(omdbData["imdbRating"]);

                                // Update movie data
                                const updatedMovie = {
                                    ...movie,
                                    runtime: runtime,
                                    rating: rating,
                                };
                                updatedMovies.push(updatedMovie);
                            }

                            updatedCalendarData[date] = updatedMovies;
                        }

                        // Update Calendar document with new data
                        await calendarDocRef.update(updatedCalendarData);
                    }
                }
            }
        }

        console.log('Operation completed');
    } catch (error) {
        console.error('Error updating documents:', error);
    } finally {
        admin.app().delete();
    }
}

// modifyCalendar();


async function getMovieNames() {
    const collections = await db.collection("uDRxTDUNpTNqb24m7wIZHix5u893");
    const seenDocRef = collections.doc('Movies');
    const favsDocRef = collections.doc('Favorites');
    const seenMoviesData = await seenDocRef.get();
    const favsMoviesData = await favsDocRef.get();
    let allMoviesIds = seenMoviesData.data();
    let result = { "seen": [], "favs": [] }; // Initialize empty arrays
    for (let index in allMoviesIds["Seen"]) {
        let movieId = allMoviesIds["Seen"][index]
        const tmdbResponse = await axios.get(`https://api.themoviedb.org/3/movie/${movieId}${API_KEY_LINK}`);
        const tmdbData = tmdbResponse.data;
        result["seen"].push(tmdbData.title); // Use push to add to the array
    }
    let favMoviesIds = favsMoviesData.data();
    for (let index in favMoviesIds["Movies"]) {
        let movieId = favMoviesIds["Movies"][index]
        const tmdbResponse = await axios.get(`https://api.themoviedb.org/3/movie/${movieId}${API_KEY_LINK}`);
        const tmdbData = tmdbResponse.data;
        result["favs"].push(tmdbData.title); // Use push to add to the array
    }
    console.log(result);
    await fs.writeFile('movieNames.json', JSON.stringify(result, null, 2)); // Write to JSON file
}

//getMovieNames();

async function modifySeen() {
    try {
        const collections = await db.collection("wkwCYVXa4TSTe2Gxs24eMNfjsnE3");
        // const excludedCollections = ["Actors", "AllMovies", "AllMoviesIds", "ExploreMovies", "Oscars"];
        // if (!excludedCollections.includes(collection.id)) {
        const moviesDocRef = collections.doc('Movies');
        const tvshowDocRef = collections.doc('TVShows');
        const seenwithDoc = collections.doc('SeenWith');
        const movieDoc = await moviesDocRef.get();
        const tvShowDoc = await tvshowDocRef.get();

        if (movieDoc.data() && tvShowDoc.data()) {
            const seen = movieDoc.data();
            const seenUpdated = { "Movies": {}, "TVShows": {} };
            if (seen["Seen"].length != 0) {
                for (const movie in seen["Seen"]) {
                    seenUpdated["Movies"][seen["Seen"][movie]] = { "friends": [] }
                }
                console.log(seenUpdated);
                // Update Calendar document with new data
                // await seenwithDoc.update(seenUpdated);
            }
            const seen2 = tvShowDoc.data();
            if (seen2["Seen"].length != 0) {
                for (const movie in seen2["Seen"]) {
                    seenUpdated["TVShows"][seen2["Seen"][movie]] = { "friends": [] }
                }
                console.log(seenUpdated);
                // Update Calendar document with new data
            }
            await seenwithDoc.set(seenUpdated);
        }

        // }

        console.log('Operation completed');
    } catch (error) {
        console.error('Error updating documents:', error);
    } finally {
        admin.app().delete();
    }
}

//modifySeen();

async function addNewSeenArray() {
    try {
        const db = admin.firestore(); // Ensure Firestore is correctly initialized.
        const collections = await db.listCollections();
        const excludedCollections = ["Actors", "AllMovies", "AllMoviesIds", "ExploreMovies", "Oscars", "Watchlists", "Reviews", "Admin", "usernames"];

        for (const collection of collections) {
            if (!excludedCollections.includes(collection.id)) {
                // Create a new document 'Seen' in each allowed collection
                const seenRef = db.collection(collection.id).doc('Seen');
                const moviesInSeen = {}; // Map to store movie details
                const tvShowsInSeen = {}; // Map to store TV show details

                // Assuming 'Movies' and 'TVShows' are collections
                // Fetch all documents from the 'Movies' collection
                const moviesDocRef = db.collection(collection.id).doc('Movies');
                const tvShowsDocRef = db.collection(collection.id).doc('TVShows');
                const moviesDoc = await moviesDocRef.get();
                const tvShowsDoc = await tvShowsDocRef.get();
                const moviesData = moviesDoc.exists ? moviesDoc.data()["Seen"] : {};
                const tvShowsData = tvShowsDoc.exists ? tvShowsDoc.data()["Seen"] : {};

                //console.log(moviesData)
                // Update the 'Seen' document with movies and TV shows
                await seenRef.set({
                    Movies: moviesData,
                    TVShows: tvShowsData
                });
            }
        }

        console.log('Operation completed');
    } catch (error) {
        console.error('Error updating documents:', error);
    } finally {
        admin.app().delete(); // Correct usage if you need to close the Firebase app
    }
}

//addNewSeenArray()

async function addNewReviews() {
    try {
        const db = admin.firestore(); // Ensure Firestore is correctly initialized.
        const collections = await db.listCollections();
        const excludedCollections = ["Actors", "AllMovies", "AllMoviesIds", "ExploreMovies", "Oscars", "Watchlists", "Reviews", "Admin", "usernames"];

        for (const collection of collections) {
            if (!excludedCollections.includes(collection.id)) {
                const reviewDocRef = db.collection(collection.id).doc('Reviews');
                const reviewDoc = await reviewDocRef.get();

                if (reviewDoc.exists) {
                    const reviewData = reviewDoc.data();
                    if (reviewData && reviewData.Movies) {
                        const updatedData = {
                            Movies: reviewData.Movies,
                            "TVShows": []
                        };


                        await reviewDocRef.set(updatedData);
                        //console.log(updatedData)
                    }
                }
            }
        }

        console.log('Operation completed');
    } catch (error) {
        console.error('Error updating documents:', error);
    } finally {
        admin.app().delete();
    }
}
//addNewReviews()



async function addSectionsToProfile() {
    try {
        const db = admin.firestore(); // Ensure Firestore is correctly initialized.
        const collections = await db.listCollections();
        const excludedCollections = ["Actors", "AllMovies", "AllMoviesIds", "ExploreMovies", "Oscars", "Watchlists", "Reviews", "Admin", "usernames", "lb_backup3"];

        for (const collection of collections) {
            if (!excludedCollections.includes(collection.id)) {
                // Create a new document 'Seen' in each allowed collection
                //const settingsRef = db.collection(collection.id).doc('Settings');
                //const rewatchedRef = db.collection(collection.id).doc('RewatchedTV');

                // Assuming 'Movies' and 'TVShows' are collections
                // Fetch all documents from the 'Movies' collection
                //const settings = await settingsRef.get()
                //const settigsData = settings.data();
                //settigsData["profileSections"] = { "Actors": { "show": true, "weight": 1 }, "Directors": { "show": true, "weight": 3 }, "MostSeenMovies": { "show": true, "weight": 0 }, "Writers": { "show": false, "weight": 4 }, "MostSeenTVShows": { "show": false, "weight": 2 } }
                //console.log(settigsData);
                //await settingsRef.set(settigsData);
                //await rewatchedRef.set({});

                const notificationsRef = db.collection(collection.id).doc("Recommendations");
                await notificationsRef.set({"Movies": [], "TVShows": []});
            }
        }

        console.log('Operation completed');
    } catch (error) {
        console.error('Error updating documents:', error);
    } finally {
        admin.app().delete(); // Correct usage if you need to close the Firebase app
    }
}

addSectionsToProfile();