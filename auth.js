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
                console.log(cred)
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
                db.collection(cred['user']['uid']).doc("Movies").set(data)
                db.collection(cred['user']['uid']).doc("TVShows").set(tvshows)
                db.collection(cred['user']['uid']).doc("Reviews").set(Review);
                db.collection(cred['user']['uid']).doc("Favorites").set(Favorites);
                db.collection(cred['user']['uid']).doc("Watchlist").set(Watchlist);
                db.collection(cred['user']['uid']).doc("Country").set(Country);
                alert("Registered! Please log in now.");
                loginform.focus()
            });
        }
    }
});
