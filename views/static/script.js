import { marked } from "https://cdn.jsdelivr.net/npm/marked/lib/marked.esm.js";
ConfigMarkdown();


// Hiding "Ask anything" when typing prompt
let AskInput = document.querySelector(".Ask-input");
let AskLabel = document.querySelector(".Ask-anything");
AskInput.addEventListener("input", ToggleAskLabel)

function ToggleAskLabel() {
    let AskInputLength = AskInput.value.length;
    if (Number(AskInputLength) == 0) {
        AskLabel.classList.remove("Ask-anything-hidden")
    } else {
        AskLabel.classList.add("Ask-anything-hidden")
    }
}


// Sending prompt to server

let SendButton = document.querySelector(".Send-button")
SendButton.addEventListener("click", (event) => { event.preventDefault() })
SendButton.addEventListener("click", SendPrompt)

const MessageContainer = document.querySelector(".Messages")
function ShowMessage() {
    let message = AskInput.value;
    let messageNode = document.createElement("div");
    messageNode.classList.add("User-message");
    messageNode.innerHTML = `<p class="User-message-text">${message}</p>`
    MessageContainer.appendChild(messageNode);
    AskInput.value = "";
    ToggleAskLabel();
    return message;
}

async function SendPrompt() {
    let message = ShowMessage()
    let Answer = document.createElement("div");
    Answer.classList.add("Answer")
    MessageContainer.appendChild(Answer);
    Answer.innerHTML = `
        ${ThinkingDetailsHtml()}
        <div class="Answer-content"></div>
        `;
    
    const res = await fetch("/generate", {
        method: "POST",
        body: JSON.stringify({ "prompt":  message})
    })
    if (!res.ok) throw new Error("Network error");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let mdBuffer = "";

    while (true) {
        const { done, value } = await reader.read()
        if (done) {
            break;
        }
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            const answerJson = JSON.parse(trimmed);
            if (answerJson.type == "reasoning-start" || answerJson.type == "text-start"){
                continue
            }
            if (answerJson.type == "reasoning-delta"){
                Answer.querySelector(".Answer-thinking-container").innerHTML+=String(answerJson.delta).replaceAll("\n", "<br>")
            }else if (answerJson.type == "reasoning-end"){
                Answer.querySelector(".Answer-thinking-label").innerHTML=answerJson.delta
                Answer.querySelector(".Answer-thinking-label").classList.add("Answer-thinking-label-no-anim")
            }else{
                Answer.querySelector(".Answer-content").innerHTML += String(answerJson.delta).replaceAll("\n", "<br>");
                mdBuffer += answerJson.delta;
            }
        }
    }

    

    Answer.querySelector(".Answer-content").innerHTML = marked.parse(mdBuffer)
    Answer.querySelector(".Answer-thinking-container").addEventListener("toggle", ()=>{
        Answer.querySelector(".Answer-thinking-arrow").classList.toggle("Answer-thinking-arrow-opened")
    })
}

function ThinkingDetailsHtml(){
    return `
    <details class="Answer-thinking-container">
            <summary class="Answer-thinking-summary">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clip-path="url(#clip0_1819_47)">
                    <path d="M4.61999 1.438C4.93253 1.438 5.24202 1.49956 5.53077 1.61917C5.81953 1.73878 6.0819 1.91409 6.3029 2.13509C6.5239 2.35609 6.69921 2.61846 6.81882 2.90722C6.93843 3.19597 6.99999 3.50546 6.99999 3.818V10.288C6.99906 10.6548 6.92409 11.0175 6.77956 11.3546C6.63504 11.6917 6.42393 11.9961 6.15891 12.2496C5.89389 12.5031 5.5804 12.7005 5.23724 12.8299C4.89409 12.9593 4.52833 13.0181 4.16191 13.0028C3.79548 12.9874 3.43593 12.8982 3.10481 12.7405C2.77369 12.5828 2.47782 12.3599 2.23494 12.0851C1.99206 11.8103 1.80718 11.4893 1.69137 11.1413C1.57556 10.7933 1.53121 10.4255 1.56099 10.06C0.993986 9.45 0.635986 8.26 0.635986 7.265C0.635986 5.911 1.30099 4.594 2.25299 4.076C2.21674 3.74358 2.25095 3.40724 2.35338 3.08892C2.45582 2.7706 2.62419 2.47743 2.84752 2.22854C3.07084 1.97965 3.34411 1.78061 3.64951 1.6444C3.95491 1.50819 4.28559 1.43786 4.61999 1.438Z" stroke="#777777" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M3.51096 5.694C3.16096 5.614 2.36996 5.095 2.25096 4.083M4.96996 8.365C6.39796 8.205 6.96296 6.699 6.99996 6.086M2.28996 8.632C1.93396 8.912 1.64996 9.549 1.55896 10.059M9.37996 1.438C8.74874 1.438 8.14338 1.68875 7.69705 2.13509C7.25071 2.58143 6.99996 3.18679 6.99996 3.818V10.288C7.00088 10.6548 7.07586 11.0175 7.22038 11.3546C7.36491 11.6917 7.57601 11.9961 7.84104 12.2496C8.10606 12.5031 8.41955 12.7005 8.7627 12.8299C9.10586 12.9593 9.47161 13.0181 9.83804 13.0028C10.2045 12.9874 10.564 12.8982 10.8951 12.7405C11.2263 12.5828 11.5221 12.3599 11.765 12.0851C12.0079 11.8103 12.1928 11.4893 12.3086 11.1413C12.4244 10.7933 12.4687 10.4255 12.439 10.06C13.006 9.45 13.363 8.26 13.363 7.265C13.363 5.911 12.699 4.595 11.747 4.076C11.7556 3.992 11.76 3.906 11.76 3.818C11.76 3.50546 11.6984 3.19597 11.5788 2.90722C11.4592 2.61846 11.2839 2.35609 11.0629 2.13509C10.8419 1.91409 10.5795 1.73878 10.2907 1.61917C10.002 1.49956 9.69251 1.438 9.37996 1.438Z" stroke="#777777" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M10.489 5.69401C10.839 5.61401 11.63 5.09501 11.749 4.08301M9.03 8.36501C7.602 8.20501 7.037 6.69901 7 6.08601M11.71 8.63201C12.066 8.91201 12.35 9.54901 12.441 10.059" stroke="#777777" stroke-linecap="round" stroke-linejoin="round"/>
                    </g>
                    <defs>
                    <clipPath id="clip0_1819_47">
                    <rect width="14" height="14" fill="white"/>
                    </clipPath>
                    </defs>
                </svg>
                <p class="Answer-thinking-label">Thinking...</p>
                <svg class="Answer-thinking-arrow" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5.25 7.5L8.89393 11.1439C8.95251 11.2025 9.04749 11.2025 9.10607 11.1439L12.75 7.5" stroke="#777777" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            </summary>
            
        </details>
    `;
    
}

function ConfigMarkdown(){
    const renderer = new marked.Renderer();

    renderer.code = (token) => {
    let {text, lang} = token;
    if (lang==undefined || lang ==null || lang == "") lang=""
    lang = lang.trim()
    return `
        <div class="Answer-code-container">
            <div class="Answer-code-lang">${String(lang).toLowerCase()}</div>
            <pre><code>${text}</code></pre>
        </div>
    `;
    };

    marked.setOptions({ renderer });
}