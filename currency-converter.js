
class CurrencyConverter extends HTMLElement {
    constructor() {
        super();
        console.log('CurrencyConverter wird initialisiert!');
        this.attachShadow({ mode: 'open' }); 
        this._currencies = {};
        this._targetCurrency = 'EUR';

        const template = document.createElement('template');
        template.innerHTML = `
            <style>
                
                .converter-widget {
                    border: 1px solid #007bff;
                    padding: 15px;
                    border-radius: 8px;
                    max-width: 300px;
                    font-family: Arial, sans-serif;
                    background-color: #f8f9fa;
                }
                
                .input-group, .result-group, .conversion-rates { margin-bottom: 15px; }
                label { display: block; margin-bottom: 5px; font-weight: 600; }
                input[type="number"], select { width: 100%; padding: 10px; border: 1px solid #ccc; box-sizing: border-box; }
                #result { font-size: 1.5em; font-weight: bold; color: #28a745; }
                .conversion-rates { font-size: 0.85em; color: #555; border-top: 1px dashed #eee; padding-top: 10px; }
                .hidden { display: none; }
                button { background-color: #6c757d; color: white; padding: 8px 12px; border: none; border-radius: 4px; cursor: pointer; margin-bottom: 10px; }
            </style>

            <div class="converter-widget">
                <div class="title-bar">
                    <h3><slot name="title">Währungsumrechner</slot></h3> 
                </div>

                <div class="input-group">
                    <label for="amount">Betrag:</label>
                    <input type="number" id="amount" value="1" min="0">
                    <select id="fromCurrency"></select>
                </div>

                <div class="result-group">
                    <label>Umrechnung in <span id="targetCurrencyDisplay"></span>:</label>
                    <div id="result">0.00</div>
                </div>

                <button id="toggleRates">Umrechnungswerte anzeigen/ausblenden</button>

                <div class="conversion-rates hidden" id="ratesDisplay">
                    <h4>Umrechnungswerte (Basis: <span id="baseCurrency"></span>)</h4>
                    <ul id="rateList"></ul>
                </div>
            </div>
        `;
        this.shadowRoot.appendChild(template.content.cloneNode(true));
    }

    static get observedAttributes() { return ['currencies', 'target-currency']; }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'currencies') {
            try { this._currencies = JSON.parse(newValue); } catch(e) { this._currencies = {}; }
        } else if (name === 'target-currency') {
            this._targetCurrency = newValue.toUpperCase();
        }
        this._updateView();
    }
    
    _updateView() {
        const fromCurrencySelect = this.shadowRoot.getElementById('fromCurrency');
        fromCurrencySelect.innerHTML = '';
        Object.keys(this._currencies).forEach(currency => {
            const option = document.createElement('option');
            option.value = currency;
            option.textContent = currency;
            fromCurrencySelect.appendChild(option);
        });
        this.shadowRoot.getElementById('targetCurrencyDisplay').textContent = this._targetCurrency;
        
        
        this._updateRatesDisplay();
        this._calculateResult();
    }

    _updateRatesDisplay() {
    const rateList = this.shadowRoot.getElementById('rateList');
    rateList.innerHTML = '';
    
    let baseCurrency = this._targetCurrency; 
    
    // Finde die Basiswährung (die Rate, die 1.0 ist)
    for (const currency in this._currencies) {
        if (this._currencies[currency] === 1.0) {
            baseCurrency = currency;
            break;
        }
    }
    
    this.shadowRoot.getElementById('baseCurrency').textContent = baseCurrency;

    
    for (const currency in this._currencies) {
        if (currency !== baseCurrency) {
            const listItem = document.createElement('li');
            
            listItem.textContent = `1 ${baseCurrency} = ${this._currencies[currency].toFixed(4)} ${currency}`;
            rateList.appendChild(listItem);
        }
    }
}
    
    _calculateResult() {
        const amount = parseFloat(this.shadowRoot.getElementById('amount').value) || 0;
        const fromCurrency = this.shadowRoot.getElementById('fromCurrency').value;
        const rateFrom = this._currencies[fromCurrency]; 
        
        const convertedAmount = amount / rateFrom; 
        this.shadowRoot.getElementById('result').textContent = convertedAmount.toFixed(2) + ' ' + this._targetCurrency;
    }


    connectedCallback() {
        this._updateView();
        
        this.shadowRoot.getElementById('amount').addEventListener('input', this._calculateResult.bind(this));
        this.shadowRoot.getElementById('fromCurrency').addEventListener('change', this._calculateResult.bind(this));
        this.shadowRoot.getElementById('toggleRates').addEventListener('click', () => {
             this.shadowRoot.getElementById('ratesDisplay').classList.toggle('hidden');
        });
    }
}

customElements.define('currency-converter', CurrencyConverter);