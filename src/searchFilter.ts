import type powerbi from "powerbi-visuals-api";
import { AdvancedFilter, BasicFilter, IAdvancedFilter, IFilterTarget } from "powerbi-models";
import { RE2JS, RE2JSCompileException, RE2JSSyntaxException } from "re2js";

type SearchResult = { filter: AdvancedFilter | BasicFilter | null } | { warning: string };

// Keep this guard in sync with the category limit in capabilities.json.
const categoryLimit = 30000;

export function searchFilter(target: IFilterTarget, text: string, useRegex: boolean, view: powerbi.DataView): SearchResult {
    if (!text.trim()) {
        return { filter: null };
    }
    if (!useRegex) {
        return { filter: new AdvancedFilter(target, "And", { operator: "Contains", value: text }) };
    }

    const category = view?.categorical?.categories?.[0];
    if (!category?.source.type?.text) {
        return { warning: "Visual_Regex_Text_Only" };
    }
    if (!category.values || category.values.length >= categoryLimit || view.metadata.segment || view.metadata.dataReduction?.categorical?.categories) {
        return { warning: "Visual_Regex_Incomplete" };
    }

    let regex: RE2JS;
    try {
        regex = RE2JS.compile(text);
    } catch (error) {
        if (error instanceof RE2JSSyntaxException || error instanceof RE2JSCompileException) {
            return { warning: "Visual_Regex_Invalid" };
        }
        throw error;
    }

    const matches = category.values.filter((value): value is string => typeof value === "string" && regex.test(value));
    return { filter: new BasicFilter(target, "In", matches) };
}

export function savedSearchText(filters: powerbi.IFilter[] = [], pattern: string): string {
    if (pattern && filters.some(filter => "operator" in filter && filter.operator === "In" && "values" in filter)) {
        return pattern;
    }
    return filters.filter((filter): filter is IAdvancedFilter => "conditions" in filter && Array.isArray(filter.conditions))
        .map(filter => filter.conditions.map(condition => condition.value).join(",")).join(" ");
}
