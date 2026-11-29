
// ==========================================
// READFORME - COMPLETE JAVASCRIPT
// ==========================================

const imageInput = document.getElementById("imageInput");
const scanButton = document.getElementById("scanButton");
const output = document.getElementById("output");
const status = document.getElementById("status");

const helpButton = document.getElementById("helpButton");
const readButton = document.getElementById("readButton");
const stopButton = document.getElementById("stopButton");


// ==========================================
// TEXT TO SPEECH
// ==========================================

let currentSpeech = null;

function speak(text) {

    if (!("speechSynthesis" in window)) {

        status.textContent =
            "Voice output is not supported.";

        return;
    }

    if (!text.trim()) {
        return;
    }

    window.speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(text);

    const voices =
        window.speechSynthesis.getVoices();

    const englishVoice =
        voices.find(v => v.lang === "en-IN") ||
        voices.find(v => v.lang === "en-US") ||
        voices.find(v => v.lang.startsWith("en"));

    if (englishVoice) {

        speech.voice = englishVoice;
        speech.lang = englishVoice.lang;

    } else {

        speech.lang = "en-US";
    }

    speech.rate = 0.9;
    speech.pitch = 1;
    speech.volume = 1;

    speech.onerror = function (event) {

        if (event.error === "interrupted" ||
            event.error === "canceled") {

            return;
        }

        console.error("Speech error:", event.error);

        status.textContent +=
            " Voice error: " + event.error +
            ". Please try Read Aloud.";
    };

    currentSpeech = speech;

    window.speechSynthesis.speak(speech);
}


// ==========================================
// AUDIO INSTRUCTIONS
// ==========================================

helpButton.addEventListener("click", function () {

    speak(
        "Welcome to Read For Me. " +
        "Every word deserves to be heard. " +
        "Activate Open Camera to capture a document. " +
        "Or choose a document image from your device. " +
        "Activate Scan Document to extract the text. " +
        "Activate Read Aloud to listen to the document. " +
        "Activate Stop Reading to stop the voice."
    );

});


// ==========================================
// IMAGE SELECTION
// ==========================================

imageInput.addEventListener("change", function () {

    if (imageInput.files.length > 0) {

        output.value = "";

        status.textContent =
            "Image selected. Activate Scan Document.";
    }

});


// ==========================================
// OCR IMAGE SCANNING
// ==========================================

scanButton.addEventListener("click", async function () {

    const image = imageInput.files[0];

    if (!image) {

        status.textContent =
            "Please choose an image first.";

        return;
    }

    scanButton.disabled = true;
    imageInput.disabled = true;
    cameraButton.disabled = true;

    output.value = "";

    status.textContent =
        "Scanning your document. Please wait.";

    try {

        const result = await Tesseract.recognize(
            image,
            "eng"
        );

        const text = result.data.text.trim();

        output.value = text;

        if (text === "") {

            status.textContent =
                "No text found. Please try a clearer image.";

        } else {

            status.textContent =
                "Scan complete. Activate Read Aloud to listen.";

            readButton.focus();
        }

    } catch (error) {

        status.textContent =
            "Scanning failed. Please try again.";

        console.error(error);

    } finally {

        scanButton.disabled = false;
        imageInput.disabled = false;
        cameraButton.disabled = Boolean(stream);
    }

});


// ==========================================
// READ ALOUD
// ==========================================

readButton.addEventListener("click", function () {

    const text = output.value.trim();

    if (text === "") {

        status.textContent =
            "No text available to read.";

        speak("No text available to read.");

        return;
    }

    status.textContent = "Reading your document.";

    speak(text);

});


// ==========================================
// STOP READING
// ==========================================

stopButton.addEventListener("click", function () {

    if ("speechSynthesis" in window) {

        window.speechSynthesis.cancel();
    }

    status.textContent = "Reading stopped.";

});


// ==========================================
// MOBILE CAMERA INTEGRATION
// ==========================================

const cameraButton =
    document.getElementById("cameraButton");

const camera =
    document.getElementById("camera");

const canvas =
    document.getElementById("canvas");

const captureButton =
    document.getElementById("captureButton");

const closeCameraButton =
    document.getElementById("closeCameraButton");

let stream = null;

let cameraScanning = false;


// ==========================================
// OPEN CAMERA
// ==========================================

cameraButton.addEventListener("click", async function () {

    cameraButton.disabled = true;

    try {

        if (!navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia) {

            throw new Error(
                "Camera access is not supported."
            );
        }

        stream = await navigator.mediaDevices.getUserMedia({

            video: {

                facingMode: {
                    ideal: "environment"
                },

                width: {
                    ideal: 1920
                },

                height: {
                    ideal: 1080
                }

            },

            audio: false

        });

        camera.srcObject = stream;

        camera.hidden = false;

        await camera.play();

        captureButton.hidden = false;
        closeCameraButton.hidden = false;

        scanButton.disabled = true;
        imageInput.disabled = true;

        status.textContent =
            "Camera opened. Position your document.";

        captureButton.focus();

        speak(
            "Camera opened. Position your phone above the document."
        );

    } catch (error) {

        closeCamera();

        status.textContent =
            "Unable to access camera. " + error.message;

        console.error("Camera error:", error);

        cameraButton.disabled = false;

    }

});


// ==========================================
// CLOSE CAMERA FUNCTION
// ==========================================

function closeCamera() {

    if (stream) {

        stream.getTracks().forEach(function (track) {

            track.stop();

        });

        stream = null;
    }

    camera.srcObject = null;

    camera.hidden = true;

    captureButton.hidden = true;

    closeCameraButton.hidden = true;

    cameraButton.disabled = false;

    scanButton.disabled = false;

    imageInput.disabled = false;
}


// ==========================================
// CAPTURE AND SCAN DOCUMENT
// ==========================================

captureButton.addEventListener("click", async function () {

    if (cameraScanning || !stream) {

        return;
    }

    if (camera.videoWidth === 0 ||
        camera.videoHeight === 0) {

        status.textContent =
            "Camera is not ready. Please try again.";

        return;
    }

    cameraScanning = true;

    captureButton.disabled = true;
    scanButton.disabled = true;
    imageInput.disabled = true;
    closeCameraButton.disabled = true;

    output.value = "";

    try {

        canvas.width = camera.videoWidth;

        canvas.height = camera.videoHeight;

        const context = canvas.getContext("2d");

        context.drawImage(

            camera,
            0,
            0,
            canvas.width,
            canvas.height

        );

        closeCamera();

        cameraButton.disabled = true;
        scanButton.disabled = true;
        imageInput.disabled = true;

        status.textContent =
            "Image captured. Scanning document.";

        speak("Image captured. Scanning document.");

        const processedImage =
            preprocessImage(canvas);

        const result = await Tesseract.recognize(

            processedImage,
            "eng"

        );

        const confidence = result.data.confidence;

        console.log("OCR Confidence:", confidence);

        output.value = result.data.text.trim();

        if (output.value === "") {

            status.textContent =
                "No text found. Please scan again.";

            speak(
                "No text found. Please scan again."
            );

            cameraButton.disabled = false;
            cameraButton.focus();

        } else if (confidence < 75) {

            status.textContent =
                "Text may be inaccurate. Please scan again.";

            speak(
                "Text recognition confidence is low. " +
                "Please scan the document again."
            );

            cameraButton.disabled = false;
            cameraButton.focus();

        } else {

            status.textContent =
                "Scan complete. Activate Read Aloud.";

            readButton.focus();

            speak(
                "Scan complete. Activate Read Aloud to listen."
            );

        }

    } catch (error) {

        closeCamera();

        status.textContent =
            "Scanning failed. Please try again.";

        console.error("Scanning error:", error);

        cameraButton.focus();

    } finally {

        cameraScanning = false;

        captureButton.disabled = false;
        scanButton.disabled = false;
        imageInput.disabled = false;
        closeCameraButton.disabled = false;
        cameraButton.disabled = false;

    }

});


// ==========================================
// CLOSE CAMERA BUTTON
// ==========================================

closeCameraButton.addEventListener("click", function () {

    closeCamera();

    status.textContent = "Camera closed.";

    cameraButton.focus();

    speak("Camera closed.");

});


// ==========================================
// IMAGE PREPROCESSING
// ==========================================

function preprocessImage(source) {

    const processedCanvas =
        document.createElement("canvas");

    const scale = Math.min(

        2,

        2400 / Math.max(
            source.width,
            source.height
        )

    );

    processedCanvas.width =
        Math.round(source.width * scale);

    processedCanvas.height =
        Math.round(source.height * scale);

    const ctx =
        processedCanvas.getContext("2d");

    ctx.filter =
        "grayscale(100%) contrast(140%)";

    ctx.drawImage(

        source,
        0,
        0,
        processedCanvas.width,
        processedCanvas.height

    );

    return processedCanvas;
}


// ==========================================
// INTERACTIVE NEURAL NETWORK BACKGROUND
// ==========================================

(() => {

    const neuralCanvas =
        document.createElement("canvas");

    neuralCanvas.id = "neuralCanvas";

    neuralCanvas.setAttribute(
        "aria-hidden",
        "true"
    );

    document.body.prepend(neuralCanvas);

    const ctx =
        neuralCanvas.getContext("2d");

    if (!ctx) return;


    // VARIABLES

    let particles = [];

    let animationId = null;

    let mouse = {

        x: null,
        y: null

    };

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    // SET CANVAS SIZE

    function resizeCanvas() {

        neuralCanvas.width =
            window.innerWidth;

        neuralCanvas.height =
            window.innerHeight;

        createParticles();

        drawParticles();
    }


    // CREATE PARTICLES

    function createParticles() {

        particles = [];

        const count =
            window.innerWidth < 600 ? 80 : 160;

        for (let i = 0; i < count; i++) {

            const x =
                Math.random() * neuralCanvas.width;

            const y =
                Math.random() * neuralCanvas.height;

            particles.push({

                x: x,
                y: y,

                baseX: x,
                baseY: y,

                size: Math.random() * 1.8 + 0.8

            });
        }
    }


    // DETECT MOUSE AND MOBILE TOUCH

    function updatePointer(event) {

        mouse.x = event.clientX;

        mouse.y = event.clientY;
    }


    function resetPointer() {

        mouse.x = null;

        mouse.y = null;
    }


    window.addEventListener(
        "pointermove",
        updatePointer
    );

    window.addEventListener(
        "pointerdown",
        updatePointer
    );

    window.addEventListener(
        "pointerup",
        function (event) {

            if (event.pointerType !== "mouse") {

                resetPointer();

            }

        }
    );

    window.addEventListener(
        "pointercancel",
        resetPointer
    );

    document.documentElement.addEventListener(
        "pointerleave",
        resetPointer
    );

    window.addEventListener(
        "blur",
        resetPointer
    );


    // MOVE PARTICLES TOWARDS POINTER

    function moveParticles() {

        for (const particle of particles) {

            let targetX = particle.baseX;

            let targetY = particle.baseY;

            if (mouse.x !== null &&
                mouse.y !== null) {

                const dx =
                    mouse.x - particle.baseX;

                const dy =
                    mouse.y - particle.baseY;

                const distance =
                    Math.sqrt(dx * dx + dy * dy);

                if (distance < 160) {

                    const force =
                        (1 - distance / 160) * 0.8;

                    targetX += dx * force;

                    targetY += dy * force;

                }
            }

            particle.x +=
                (targetX - particle.x) * 0.1;

            particle.y +=
                (targetY - particle.y) * 0.1;
        }
    }


    // DRAW GLOWING BLUE PARTICLES

    function drawParticles() {

        ctx.clearRect(

            0,
            0,
            neuralCanvas.width,
            neuralCanvas.height

        );

        for (const particle of particles) {

            ctx.beginPath();

            ctx.arc(

                particle.x,
                particle.y,
                particle.size,
                0,
                Math.PI * 2

            );

            ctx.fillStyle = "#65bfff";

            ctx.shadowColor = "#168aff";

            ctx.shadowBlur = 8;

            ctx.fill();

            ctx.shadowBlur = 0;
        }

        connectParticles();

        if (!reducedMotion.matches) {

            connectToPointer();
        }
    }


    // CONNECT NEARBY PARTICLES

    function connectParticles() {

        for (let i = 0;
             i < particles.length;
             i++) {

            for (let j = i + 1;
                 j < particles.length;
                 j++) {

                const dx =
                    particles[i].x - particles[j].x;

                const dy =
                    particles[i].y - particles[j].y;

                const distance =
                    Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {

                    const opacity =
                        (1 - distance / 120) * 0.5;

                    ctx.beginPath();

                    ctx.moveTo(

                        particles[i].x,
                        particles[i].y

                    );

                    ctx.lineTo(

                        particles[j].x,
                        particles[j].y

                    );

                    ctx.strokeStyle =
                        `rgba(35, 145, 255, ${opacity})`;

                    ctx.lineWidth = 0.8;

                    ctx.stroke();

                }
            }
        }
    }


    // CONNECT PARTICLES TO MOUSE OR FINGER

    function connectToPointer() {

        if (mouse.x === null ||
            mouse.y === null) {

            return;
        }

        for (const particle of particles) {

            const dx =
                mouse.x - particle.x;

            const dy =
                mouse.y - particle.y;

            const distance =
                Math.sqrt(dx * dx + dy * dy);

            if (distance < 150) {

                const opacity =
                    1 - distance / 150;

                ctx.beginPath();

                ctx.moveTo(

                    mouse.x,
                    mouse.y

                );

                ctx.lineTo(

                    particle.x,
                    particle.y

                );

                ctx.strokeStyle =
                    `rgba(80, 185, 255, ${opacity})`;

                ctx.lineWidth = 1;

                ctx.stroke();

            }
        }
    }


    // ANIMATION LOOP

    function animate() {

        moveParticles();

        drawParticles();

        animationId =
            requestAnimationFrame(animate);
    }


    // REDUCED MOTION ACCESSIBILITY

    function updateAnimation() {

        if (animationId !== null) {

            cancelAnimationFrame(animationId);

            animationId = null;
        }

        if (reducedMotion.matches) {

            resetPointer();

            for (const particle of particles) {

                particle.x = particle.baseX;

                particle.y = particle.baseY;

            }

            drawParticles();

        } else {

            animate();

        }
    }


    // HANDLE SCREEN RESIZE

    window.addEventListener(

        "resize",
        resizeCanvas

    );

    if (reducedMotion.addEventListener) {

        reducedMotion.addEventListener(

            "change",
            updateAnimation

        );

    } else if (reducedMotion.addListener) {

        reducedMotion.addListener(
            updateAnimation
        );

    }


    // START BACKGROUND

    resizeCanvas();

    updateAnimation();

})();
