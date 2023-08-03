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


const loginform = document.querySelector('#login-form');
loginform.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginform['email'].value;
    const password = loginform['pass'].value;
    try {
        auth.signInWithEmailAndPassword(email, password).then(cred => {
            setTimeout(() => {
                window.open("index.html", "_self");
            }, 500); // wait for 1 second
        })
    } catch {
        alert("Check the data you inputed!");
    }
});
const forgot = document.querySelector('#forgot-form');
forgot.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = forgot['email_send'].value;
    firebase.auth().sendPasswordResetEmail(email)
    alert("Email set! Check Spam!");
});

const signupForm = document.querySelector('#signup-form');
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = signupForm['email'].value;
    const password = signupForm['pass'].value;
    const rpassword = signupForm['rpass'].value;

    if (password == rpassword) {
        confirmation = confirm("Are you a new user? (If you're not, this will delete all your current data) Do you wish to proceed?")
        if (confirmation) {
            auth.createUserWithEmailAndPassword(email, password).then(cred => {
                let data = {
                    Seen: []
                }
                let tvshows = {
                    Seen: []
                }
                let Review = {
                    Seen: []
                }
                let Favorites = {
                    Movies: [],
                    TVShows: []
                }
                let Watchlist = {
                    Movies: [],
                    TVShows: []
                }
                let Country = {
                    Country: "US"
                }
                let FavDirectors = {
                }
                let FavActors = {
                }
                let Calendar = {
                }
                let Rewatched = {
                }
                let Settings = {
                    "darkMode": true, "dontAskCalendar": false
                }
                db.collection(cred['user']['uid']).doc("Movies").set(data)
                db.collection(cred['user']['uid']).doc("TVShows").set(tvshows)
                db.collection(cred['user']['uid']).doc("Reviews").set(Review);
                db.collection(cred['user']['uid']).doc("Favorites").set(Favorites);
                db.collection(cred['user']['uid']).doc("Watchlist").set(Watchlist);
                db.collection(cred['user']['uid']).doc("Country").set(Country);
                db.collection(cred['user']['uid']).doc("Calendar").set(Calendar);
                db.collection(cred['user']['uid']).doc("FavDirectors").set(FavDirectors);
                db.collection(cred['user']['uid']).doc("FavActors").set(FavActors);
                db.collection(cred['user']['uid']).doc("Rewatched").set(Rewatched);
                db.collection(cred['user']['uid']).doc("Settings").set(Settings);
                alert("Registered! Please log in now.");
                loginform.focus()
            });
        }
    }
});
