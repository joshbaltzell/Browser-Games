// Starts the game.
startAutosave()
useGameStore.subscribe(advanceTutorial)
document.addEventListener('mousedown', blockDuringTutorial, true)
document.addEventListener('click', blockDuringTutorial, true)
mount(App, document.getElementById('root'))
