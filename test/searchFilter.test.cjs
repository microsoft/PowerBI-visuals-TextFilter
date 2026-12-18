const assert = require("node:assert/strict");
const test = require("node:test");
const { searchFilter, savedSearchText } = require("../.tmp/tests/searchFilter");

const target = { table: "Places", column: "City" };
const view = (values, metadata = {}) => ({
    metadata,
    categorical: { categories: [{ source: { type: { text: true } }, values }] }
});

test("legacy Contains restores and submits literal text without enumerating values", () => {
    const saved = { conditions: [{ operator: "Contains", value: "York;.*" }] };
    const text = savedSearchText([saved], "");
    assert.equal(text, "York;.*");
    const { filter } = searchFilter(target, text, false, undefined);
    assert.deepEqual(filter.toJSON().conditions, saved.conditions);
});

test("Regex matches text, skips blanks, and restores the pattern rather than the matched values", () => {
    const data = view(["New York", "York", "Newark", null]);
    const { filter } = searchFilter(target, "^New", true, data);
    assert.deepEqual(filter.values, ["New York", "Newark"]);
    assert.equal(savedSearchText([filter.toJSON()], "^New"), "^New");
    assert.deepEqual(searchFilter(target, "^Missing", true, data).filter.values, []);
    assert.equal(savedSearchText([], "^New"), "");
});

test("invalid expressions and incomplete data warn rather than replacing the filter", () => {
    assert.equal(searchFilter(target, "(", true, view(["York"])).warning, "Visual_Regex_Invalid");
    assert.equal(searchFilter(target, ".", true, view(["York"], { segment: {} })).warning, "Visual_Regex_Incomplete");
    assert.equal(searchFilter(target, ".", true, view(Array(30000).fill("York"))).warning, "Visual_Regex_Incomplete");
    assert.equal(searchFilter(target, "York", true, view(Array(29999).fill("Rome"))).filter.values.length, 0);
    assert.equal(searchFilter(target, "", true, undefined).filter, null);
});
