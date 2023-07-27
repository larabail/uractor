const fs = require('fs');
const admin = require('firebase-admin');
var serviceAccount = require("./privateKey.json");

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

fs.readFile('./oscars_api.json', 'utf8', (err, data) => {
    console.log("Reading...")
    if (err) {
        console.error('An error occurred:', err);
    } else {
        var oscars = JSON.parse(data);
        var i = 0;
        var writeData = function (i) {
            console.log(Object.keys(oscars).length)
            if (i < Object.keys(oscars).length) {
                let person = oscars[i];
                let id = person['tmdb_id'];
                let docId = `${id}`;
                db.collection('Oscars').doc(docId).set(person)
                    .then(() => {
                        console.log('Document successfully written!');
                        setTimeout(function () {
                            writeData(i + 1);
                        }, 1000);
                    })
                    .catch((error) => {
                        console.error('Error writing document: ', error);
                    });
            }
        }
        writeData(i);
    }
});
