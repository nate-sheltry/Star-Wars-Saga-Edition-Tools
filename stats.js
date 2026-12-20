import { SKILLS, Character } from "./definitions.js";
import { Class } from "./class.js";

export class Stat {
    static total_points;
    static #base_cost
    static #min_value
    static #max_value
    static #map
    #value_element
    #modifier_element
    #value

    static initialize(points, min_value, max_value, starting_cost, cost_increase_map){
        this.total_points = points;
        this.#base_cost = starting_cost
        this.#min_value = min_value
        this.#max_value = max_value
        this.#map = cost_increase_map
        this.#map = cost_increase_map
    }

    static CheckStats(){
        return this.total_points == 0;
    }

    constructor(starting_value, value_element, modifier_element, ageBonus=0, speciesBonus=0){
        this.#value = starting_value
        this.#value_element = value_element;
        this.#modifier_element = modifier_element;
        this.ageBonus = ageBonus;
        this.speciesBonus = speciesBonus;
    }

    get value() {
        return this.#value + this.speciesBonus + this.ageBonus
    }

    #computeCost(val){
        let cost = Stat.#base_cost;
        for (const el of Stat.#map){
            if(el.value <= val) cost += el.increase;
        }
        return cost;
    }

    IncrementValue(change){
        const target = this.#value + change;
        // Return early if the change is out of range.
        if(target < Stat.#min_value || target > Stat.#max_value)
            return false;
        if (change > 0){
            let cost = this.#computeCost(target)
            if(Stat.total_points < cost)
                return false;
            Stat.total_points -= cost;
            this.#value = target;
        }  else if (change < 0) {
            let cost = this.#computeCost(this.#value)
            Stat.total_points += cost;
            this.#value = target;
        }
        return true;
    }
    Update() {
        this.#value_element.textContent = this.value;
        this.#modifier_element.textContent = this.Modifier();
        Class.UpdateDefenses();
        SKILLS.forEach(skill => {Character.Skills[skill].Update()})
    }
    SetupEventListener(change, element, point_element){
        element.addEventListener('click', (e) => {
            const el = e.target
            this.IncrementValue(change)
            try {
                if(point_element.value != undefined)
                    point_element.value = Stat.total_points
                if(point_element.textContent != undefined)
                    point_element.textContent = Stat.total_points
            } catch (e) {

            }
            this.Update();
        })
    }
    Modifier() {
        return Math.floor(this.value / 2) - 5
    }
}