var TA = document.getElementById("textarea")
TA.addEventListener("keypress", (event) => {
    if(event.key == "Enter") {
        TA.value += "<br>"
    }
});