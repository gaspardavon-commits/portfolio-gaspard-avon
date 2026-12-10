// Production URL du Webhook n8n (workflow « TP Portfolio – Page de contact »).
// Remplacez la valeur ci-dessous par l'URL de production copiée dans n8n.
const WEBHOOK_URL = "https://gaspardavon.app.n8n.cloud/webhook/contact-portfolio";

const form = document.getElementById("contact");
const button = document.getElementById("envoyer");
const retour = document.getElementById("retour");
const dateField = document.getElementById("date_souhaitee");

// La date minimale est aujourd'hui (heure locale).
const now = new Date();
dateField.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function show(text, kind) {
  retour.textContent = text;
  retour.className = kind;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const body = new URLSearchParams();
  for (const name of ["nom", "email", "organisation", "message", "date_souhaitee", "heure_souhaitee"]) {
    body.append(name, form.elements[name].value.trim());
  }

  button.disabled = true;
  show("Envoi en cours…", "");

  try {
    const response = await fetch(WEBHOOK_URL, { method: "POST", body });
    let data = null;
    try { data = await response.json(); } catch { /* réponse non JSON */ }

    if (response.status === 200 && data && data.ok) {
      show(`${data.message} Référence : ${data.reference}`, "ok");
      form.reset();
    } else if (response.status === 400 && data && data.message) {
      show(data.message, "err");
    } else {
      show("La demande n'a pas pu être enregistrée. Réessayez plus tard.", "err");
    }
  } catch {
    show("La demande n'a pas pu être envoyée. Vérifiez votre connexion et réessayez.", "err");
  } finally {
    button.disabled = false;
  }
});
