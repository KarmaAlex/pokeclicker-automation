/**
 * @class Reduces time needed to use pokeballs and safari game actions by a configurable amount
 */
class FastGrind{
    static Settings = {
                          FeatureEnabled: "FastGrind-Enabled",

                          // Notification types
                          Safari: "Safari-Mult",
                          Pokeball: "Pokeball-Mult"
                      };
    static oldValuesPokeballs = []
    static oldValuesSafari = {}
    static __internal__dropdownPokeball;
    static featureEnabled = true;

    /**
     * @brief Builds the menu
     *
     * @param initStep: The current automation init step
     */
    static initialize(initStep)
    {
        if (initStep == Automation.InitSteps.BuildMenu)
        {
            this.__internal__buildMenu();
        }
        else if (initStep == Automation.InitSteps.Setup)
        {
            Automation.Utils.LocalStorage.setDefaultValue(this.Settings.FeatureEnabled, true);
            Automation.Utils.LocalStorage.setDefaultValue(this.Settings.Safari, 1);
            Automation.Utils.LocalStorage.setDefaultValue(this.Settings.Pokeball, 1);
            this.__initValues();
        }
        else if (initStep == Automation.InitSteps.Finalize){
            this.updateSafariValues()
            this.updatePokeballValues()
        }
    }

    /**
     * @brief Builds the menu
     */
    static __internal__buildMenu()
    {
        // Add the related button to the automation menu
        let fgContainer = document.createElement("div");
        Automation.Menu.AutomationButtonsDiv.appendChild(fgContainer);

        Automation.Menu.addSeparator(fgContainer);

        let fgTooltip = "Enables fast grind options";
        let fgButton = Automation.Menu.addAutomationButton("FastGrind", this.Settings.FeatureEnabled, fgTooltip, fgContainer);
        const prevOnClick = fgButton.onclick;
        fgButton.onclick = (ev)=>{
            prevOnClick();
            this.featureEnabled = this.featureEnabled == "true" ? "false" : "true";
            this.updatePokeballValues();
            this.updateSafariValues();
        }

        const fgSettingsPanel = Automation.Menu.addSettingPanel(fgButton.parentElement.parentElement);

        // Build the advanced settings
        this.__internal__buildAdvancedSettings(fgSettingsPanel);
    }

    static __internal__buildAdvancedSettings(parent)
    {
        const selectOptions = [1, 2, 5, 10, 50]
        const dropdownOptionsPokeball = []
        const dropdownOptionsSafari = []

        let savedPokeballOption = parseInt(Automation.Utils.LocalStorage.getValue(this.Settings.Pokeball));
        let savedSafariOption = parseInt(Automation.Utils.LocalStorage.getValue(this.Settings.Safari));

        for(const n of selectOptions){
            const elementPokeball = document.createElement("div");
            elementPokeball.style.paddingTop = "1px";
            elementPokeball.appendChild(document.createTextNode(n));
            dropdownOptionsPokeball.push({ value: n, element: elementPokeball, selected: (n == savedPokeballOption) });

            const elementSafari = document.createElement("div");
            elementSafari.style.paddingTop = "1px";
            elementSafari.appendChild(document.createTextNode(n));
            dropdownOptionsSafari.push({ value: n, element: elementSafari, selected: (n == savedSafariOption) });
        }
        const tooltipPokeball = "Multiplier to appy to pokeball catch timers";
        const tooltipSafari = "Mutiplier to apply to safari zone action timers";

        this.__internal__dropdownPokeball = Automation.Menu.createDropdownListWithHtmlOptions(dropdownOptionsPokeball, "Pokeball multiplier", tooltipPokeball);
        this.__internal__dropdownPokeball.getElementsByTagName('button')[0].style.width = "59px";
        this.__internal__dropdownSafari = Automation.Menu.createDropdownListWithHtmlOptions(dropdownOptionsSafari, "Safari game multiplier", tooltipSafari);
        this.__internal__dropdownSafari.getElementsByTagfeatureEnabledName('button')[0].style.width = "59px";

        this.__internal__dropdownPokeball.onValueChange = ()=>{
            Automation.Utils.LocalStorage.setValue(this.Settings.Pokeball, this.__internal__dropdownPokeball.selectedValue);
            this.updatePokeballValues();
        }
        this.__internal__dropdownSafari.onValueChange = ()=>{
            Automation.Utils.LocalStorage.setValue(this.Settings.Safari, this.__internal__dropdownSafari.selectedValue);
            this.updateSafariValues();
        }
        parent.appendChild(this.__internal__dropdownPokeball);
        parent.appendChild(this.__internal__dropdownSafari);
    }

    static __initValues(){
        this.featureEnabled = Automation.Utils.LocalStorage.getValue(this.Settings.FeatureEnabled);
        for(const pokeball of App.game.pokeballs.pokeballs){this.oldValuesPokeballs.push(pokeball.catchTime)}
        for(const key in SafariBattle.Speed){this.oldValuesSafari[key] = SafariBattle.Speed[key]}
    }

    static updatePokeballValues(){
        let mult = this.__internal__dropdownPokeball.selectedValue
        let pokeballs = App.game.pokeballs.pokeballs;
        for(let i  = 0; i < pokeballs.length; i++){
            pokeballs[i].catchTime = this.oldValuesPokeballs[i] / (this.featureEnabled == "true" ? mult : 1);
        }
    }

    static updateSafariValues(){
        let mult = this.__internal__dropdownSafari.selectedValue
        let speed = SafariBattle.Speed
        for(const key in speed){
            speed[key] = this.oldValuesSafari[key] / (this.featureEnabled == "true" ? mult : 1);
        }
    }
}
