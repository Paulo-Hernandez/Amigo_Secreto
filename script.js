let serviceID = localStorage.getItem('emailjs_service_id') || '';
let templateID = localStorage.getItem('emailjs_template_id') || '';
let publicKey = localStorage.getItem('emailjs_public_key') || '';
let participants = [];
let currentParticipantIndex = null;

// Inicializar EmailJS si ya existe la clave pública guardada
if (publicKey) {
    (function(){
        emailjs.init(publicKey);
        console.log("EmailJS inicializado con clave guardada.");
    })();
}


// GESTIÓN DE CONFIGURACIÓN

function openSettings() {
    document.getElementById('input-service-id').value = serviceID;
    document.getElementById('input-template-id').value = templateID;
    document.getElementById('input-public-key').value = publicKey;
    document.getElementById('settings-modal').classList.remove('hidden');
}

function closeSettings() {
    document.getElementById('settings-modal').classList.add('hidden');
}

function saveSettings() {
    const sId = document.getElementById('input-service-id').value.trim();
    const tId = document.getElementById('input-template-id').value.trim();
    const pKey = document.getElementById('input-public-key').value.trim();

    if (!sId || !tId || !pKey) {
        alert("Por favor completa todos los campos de configuración.");
        return;
    }
    serviceID = sId;
    templateID = tId;
    publicKey = pKey;

    localStorage.setItem('emailjs_service_id', serviceID);
    localStorage.setItem('emailjs_template_id', templateID);
    localStorage.setItem('emailjs_public_key', publicKey);

    emailjs.init(publicKey);
    
    alert("✅ Configuración guardada correctamente.");
    closeSettings();
}


//  GESTIÓN DE PARTICIPANTES


function addParticipant() {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const wishlistInput = document.getElementById('wishlist'); 
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const wishlist = wishlistInput.value.trim() || "¡Sorpréndeme! (No especificó deseos)"; 

    if (!name || !email) return alert("Por favor ingresa nombre y correo.");
    if (!email.includes('@')) return alert("Por favor ingresa un correo válido.");

    participants.push({ name, email, wishlist, exclusions: [] }); 
    renderList();
    
    nameInput.value = '';
    emailInput.value = '';
    wishlistInput.value = ''; 
    nameInput.focus();
}

function renderList() {
    const list = document.getElementById('list');
    list.innerHTML = ''; 

    participants.forEach((p, index) => {
        // Contamos cuántas restricciones tiene para mostrarlo visualmente
        const exclusionCount = p.exclusions.length > 0 ? `(${p.exclusions.length})` : '';

        const li = document.createElement('li');
        li.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:2px;">
                <span>👤 <strong>${p.name}</strong> <small>(${p.email})</small></span>
                <span style="font-size:0.85em; color:var(--green);">🎁 <em>${p.wishlist}</em></span>
            </div>
            <div>
                <button class="btn-exclusion" onclick="openExclusionModal(${index})" title="Evitar que regale a...">🚫 ${exclusionCount}</button>
                <button class="delete-btn" onclick="removeParticipant(${index})">✖</button>
            </div>
        `;
        list.appendChild(li);
    });

    document.getElementById('count-display').innerText = participants.length;
    document.getElementById('btn-next').disabled = participants.length < 3;
}

function removeParticipant(index) {
    participants.splice(index, 1);
    renderList();
}

// Navegación
function goToStep2() {
    // Validar que haya configuración antes de avanzar
    if(!serviceID || !templateID || !publicKey) {
        alert("⚠️ Faltan datos de configuración.\n\nHaz clic en el engranaje (⚙️) arriba a la derecha para configurar EmailJS.");
        return;
    }
    
    document.getElementById('section-register').classList.add('hidden');
    document.getElementById('section-send').classList.remove('hidden');
}

function goBack() {
    document.getElementById('section-register').classList.remove('hidden');
    document.getElementById('section-send').classList.add('hidden');
}


//  LÓGICA DEL SORTEO Y ENVÍO


async function performDrawAndSend() {
    if(!serviceID || !templateID || !publicKey) {
        alert("⚠️ Faltan datos de configuración.\n\nPor favor configura el servicio primero.");
        return;
    }
    if (participants.length < 3) return alert("Se necesitan mínimo 3 personas.");

    const btn = document.getElementById('btn-send');
    const logBox = document.getElementById('console-log');
    
    btn.disabled = true;
    btn.innerText = "🚀 Calculando sorteo válido...";
    logBox.classList.remove('hidden');
    logBox.innerHTML = '<div class="log-title">Estado del envío:</div>';

    // ALGORITMO CON RESTRICCIONES (Reintentos)
    
    let isValid = false;
    let attemptCount = 0;
    const maxAttempts = 5000; // Evitar cuelgues infinitos
    let finalPairs = []; 

    const givers = [...participants];
    let receivers = [];

    while (!isValid && attemptCount < maxAttempts) {
        attemptCount++;
        
        receivers = [...participants];
        // Fisher-Yates Shuffle
        for (let i = receivers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
        }

        let possibleThisRound = true;
        
        for (let i = 0; i < givers.length; i++) {
            const giver = givers[i];
            const receiver = receivers[i];

            // Regla A: No regalarse a sí mismo
            if (giver.email === receiver.email) {
                possibleThisRound = false;
                break;
            }
            // Regla B: No regalar a alguien en su lista de exclusiones
            if (giver.exclusions.includes(receiver.email)) {
                possibleThisRound = false;
                break;
            }
        }

        if (possibleThisRound) {
            isValid = true;
        }
    }

    if (!isValid) {
        btn.disabled = false;
        btn.innerText = "📨 Sortear y Enviar Correos";
        alert("⚠️ No se encontró una combinación válida con estas restricciones.\n\nIntenta eliminar algunas restricciones o agregar más participantes.");
        return;
    }

    // Si llegamos aquí, 'givers[i]' le regala a 'receivers[i]' y es válido.
    addToLog(`✅ Sorteo válido encontrado en ${attemptCount} intentos.`);

    addToLog("📥 Descargando archivo de respaldo..."); 
    downloadExcel(givers, receivers);

    btn.innerText = "📨 Enviando correos...";

    
    // ENVÍO DE CORREOS

    const emailPromises = givers.map((giver, i) => {
        const receiver = receivers[i];
        
        const templateParams = {
            to_name: giver.name,
            to_email: giver.email,
            friend_name: receiver.name,
            friend_wishlist: receiver.wishlist
        };

        return emailjs.send(serviceID, templateID, templateParams)
            .then(() => {
                addToLog(`✅ Enviado a ${giver.name}`);
                return { success: true };
            })
            .catch((error) => {
                console.error("Error:", error);
                addToLog(`❌ Falló envío a ${giver.name}`);
                return { success: false };
            });
    });

    try {
        await Promise.all(emailPromises);
        addToLog("🎉 ¡Todos los procesos terminaron!");
        btn.innerText = "¡Finalizado!";
        alert("Proceso completado. Revisa el registro.");
    } catch (error) {
        addToLog("⚠️ Hubo un error general.");
    }
}

function addToLog(message) {
    const box = document.getElementById('console-log');
    const div = document.createElement('div');
    div.innerText = message;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
}


function handleInputKey(event) {
    if (event.key === 'Enter') {
        addParticipant();
    }
}


function resetApp() {
    if (participants.length === 0) return; 

    if (confirm("¿Estás seguro de que quieres borrar toda la lista y empezar de cero?")) {
        participants = []; 
        renderList(); 
        
        // Limpiar inputs por si quedó algo escrito
        document.getElementById('name').value = "";
        document.getElementById('email').value = "";
        document.getElementById('wishlist').value = "";
        
        // Asegurar que estamos en la pantalla 1
        document.getElementById('section-register').classList.remove('hidden');
        document.getElementById('section-send').classList.add('hidden');
        
        // Reiniciar botones y logs
        document.getElementById('btn-send').disabled = false;
        document.getElementById('btn-send').innerText = "📨 Sortear y Enviar Correos";
        document.getElementById('console-log').classList.add('hidden');
        document.getElementById('console-log').innerHTML = '<div class="log-title">Estado del envío:</div>';
    }
}

function openExclusionModal(index) {
    currentParticipantIndex = index;
    const p = participants[index];
    document.getElementById('exclusion-name').innerText = p.name;
    const listContainer = document.getElementById('exclusion-list');
    listContainer.innerHTML = '';

    // Generar checkboxes para todos EXCEPTO uno mismo
    participants.forEach((candidate, i) => {
        if (i !== index) { // No puede bloquearse a sí mismo (ya está implícito)
            const div = document.createElement('div');
            div.style.marginBottom = "5px";
            
            // Ver si ya estaba excluido
            const isChecked = p.exclusions.includes(candidate.email) ? 'checked' : '';

            div.innerHTML = `
                <input type="checkbox" id="exc-${i}" value="${candidate.email}" ${isChecked}>
                <label for="exc-${i}" style="display:inline; font-weight:normal;">${candidate.name}</label>
            `;
            listContainer.appendChild(div);
        }
    });

    document.getElementById('exclusion-modal').classList.remove('hidden');
}

function closeExclusionModal() {
    document.getElementById('exclusion-modal').classList.add('hidden');
    currentParticipantIndex = null;
}

function saveExclusions() {
    if (currentParticipantIndex === null) return;

    const checkboxes = document.querySelectorAll('#exclusion-list input[type="checkbox"]');
    const newExclusions = [];

    checkboxes.forEach(cb => {
        if (cb.checked) {
            newExclusions.push(cb.value); // Guardamos el email del excluido
        }
    });

    participants[currentParticipantIndex].exclusions = newExclusions;
    closeExclusionModal();
    renderList(); // Para actualizar el contador en el botón
}

function downloadExcel(givers, receivers) {
    
    let csvContent = "Quien Regala,Email Regala,Para Quien,Email Para Quien\n";

    givers.forEach((giver, index) => {
        const receiver = receivers[index];
        // Formato: NombreA, EmailA, NombreB, EmailB
        const row = `${giver.name},${giver.email},${receiver.name},${receiver.email}`;
        csvContent += row + "\n";
    });

    // \ufeff es necesario para que Excel reconozca los acentos correctamente
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });

    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "resultados_amigo_secreto.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}