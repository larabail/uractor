const popup = document.querySelector('#login-form');
popup.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = popup['email'].value;
    const password = popup['pass'].value;
    try {
        auth.signInWithEmailAndPassword(email, password).then(cred => {
            alert("Logged in!");
            console.log(cred);
            window.open("index.html", "_self");
        })
    } catch {
        alert("Check the data you inputed!");
    }
});