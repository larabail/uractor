var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    authDomain: "actordb-cf981.firebaseapp.com",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
};

firebase.initializeApp(config);
const db = firebase.firestore();
const auth = firebase.auth();
db.settings({ timestampsInSnapshots: true });
userId = "";

auth.onAuthStateChanged(user => {
    if (user) {
        sessionStorage.userID = user['uid']
        userId = user['uid']
        sessionStorage.email = (user['email'])
    }
    loadMain()
});

function loadMainHtml(html) {
    document.getElementById('content').innerHTML += html
    options = document.getElementById('countries').getElementsByTagName('option');
    for (option in options) {
        if ((options[option].value) == country) {
            options[option].selected = 'selected';
        }
    }

    actrs = []
    for (item in fav_actors) {
        item = [fav_actors[item], parseInt(item)]
        actrs.push(item)
    }
    actrs.sort((a, b) => a[0] - b[0]);
    actrs.reverse()
    const link = "https://api.themoviedb.org/3/person/"
    const api_key_actor = "?api_key=***REMOVED***"
    const img = 'https://image.tmdb.org/t/p/w500/'
    stats = document.getElementById('actors');
    i = 0;
    while (i < 12 && i < actrs.length) {
        complete_link_actor = (link + actrs[i][1].toString() + api_key_actor);
        response2 = fetch(complete_link_actor).then((response2) => response2.json())
            .then((data2) => {
                photo = img + data2['profile_path']
                id = data2['id']
                const actorLink = document.createElement('a');
                actorLink.addEventListener('click', function () {
                    sessionStorage.data = JSON.stringify(data2);
                    window.open('actors.html', "_self");
                })

                const image = document.createElement('img');
                image.className = "aimgList"
                image.src = photo

                actorLink.appendChild(image)

                stats.appendChild(actorLink)
                //stats += `<a onClick="seeActor(${actrs[i][1].toString()})"><img class="aimg" src="${photo}"/></a>`;
            })
        i++;
    }

    dires = []
    for (item in fav_directors) {
        item = [fav_directors[item], parseInt(item)]
        dires.push(item)
    }
    dires.sort((a, b) => a[0] - b[0]);
    dires.reverse()
    stats2 = document.getElementById('directors');
    i = 0;
    while (i < 12 && i < dires.length) {
        complete_link_actor = (link + dires[i][1].toString() + api_key_actor);
        response2 = fetch(complete_link_actor).then((response2) => response2.json())
            .then((data2) => {
                photo = img + data2['profile_path']
                id = data2['id']
                const actorLink = document.createElement('a');
                actorLink.addEventListener('click', function () {
                    sessionStorage.data = JSON.stringify(data2);
                    window.open('director_result.html', "_self");
                })

                const image = document.createElement('img');
                image.className = "aimgList"
                image.src = photo

                actorLink.appendChild(image)

                stats2.appendChild(actorLink)
                //stats += `<a onClick="seeActor(${actrs[i][1].toString()})"><img class="aimg" src="${photo}"/></a>`;
            })
        i++;
    }
}

function seeActor(id) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/person/"
    response = fetch(link + id + api_key_actor).then((response) => response.json())
        .then((data) => {
            sessionStorage.data = JSON.stringify(data);
            window.open('actors.html', "_self");
        });
}

const countries_link = "https://api.themoviedb.org/3/configuration/countries?api_key=***REMOVED***"

country = ""

function updateCountry(element) {
    uid = sessionStorage.userID
    var userDoc = db.collection(uid).doc("Country");
    userDoc.update({ 'Country': element.value })
}

function loadMain() {
    fav_actors = []
    fav_directors = []
    auth.onAuthStateChanged(user => {
        email = sessionStorage.email
        if (user) {
            sessionStorage.userID = (user['uid']);
            db.collection(user["uid"]).get().then(snapshot => {
                data3 = snapshot.docs;
                data3.forEach(doc => {
                    if (doc.id == "Country") {
                        country = doc.data()['Country']
                    } else if (doc.id == "FavActors") {
                        fav_actors = (doc.data());
                    } else if (doc.id == "FavDirectors") {
                        fav_directors = (doc.data());
                    }
                });
            });
            db.collection(user["uid"]).get().then(snapshot => {
                if (!snapshot) {
                    window.open('index.html', '_self');
                } else {
                    html = `
                                <h1>Welcome ${email}!</h1>
                                <label for="countries">Country you stream in</label>
                                <select name="countries" id="countries" style="padding:10px; border-radius:20px; background-color: rgba(0, 0, 0, 1); color:white " onchange="updateCountry(this)">`
                    response = fetch(countries_link).then((response) => response.json()).then((data) => {
                        for (country2 in data) {
                            html += `<option value="${data[country2]['iso_3166_1']}">${data[country2]['english_name']}</option>`
                        }
                        html += `</select>`;
                        loadMainHtml(html)
                    });
                }
            });

        } else {
            window.open('index.html', '_self');
        }
    });
}
function openWindow(name) {
    window.open(name, '_self')
}

function deleteAccount() {
    // HTTP endpoint to delete a user account
    const auth = firebase.auth();
    const user = auth.currentUser;

    // Check if a user is signed in
    if (user) {
        // Prompt the user to confirm the account deletion
        const confirmation = confirm('Are you sure you want to delete your account? This action cannot be undone.');

        if (confirmation) {
            // Call the Firebase Auth delete method to delete the user account
            user.delete()
                .then(() => {
                    // Account deleted successfully
                    alert('Your account has been deleted.');
                    // Redirect the user to the sign-in page or perform any other actions as needed.
                })
                .catch((error) => {
                    // An error occurred during account deletion
                    console.error('Error deleting user:', error);
                    alert('An error occurred while deleting your account. Please try again.');
                });
        }
    } else {
        // User is not signed in
        alert('You are not signed in. Please sign in first.');
    }

}


function logout() {
    firebase.auth().signOut().then(function () {
        console.log("logged out")
    }, function (error) {
        // An error happened.
    });
    window.open('index.html', '_self')
}