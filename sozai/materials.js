// Equipment recipes mix item codes, alternative recipes and plain acquisition
// notes. A date or a rank in a note is never an item number.
var FeriasMaterials = (function () {
	"use strict";
	function escapeText(value) {
		return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
	}

	function material(token, items) {
		var match = /^([0-9A-F]{4})([1-9]\d*)(R?)$/.exec(token);
		return match && items[match[1]] ? match : null;
	}

	function html(recipe, items, separator) {
		if (!recipe) return "";
		var parts = recipe.split(" "), links = [];
		for (var i = 0; i < parts.length; i++) {
			var field = material(parts[i], items);
			if (!field) {
				if (parts[i] === "or") {
					links.push("또는");
					continue;
				}
				// Preserve spaces and intentional line breaks in the entire note.
				return escapeText(recipe).replace(/&lt;br&gt;/g, "<br>");
			}
			links.push("<a href='../sozai/sozai.htm?" + field[1] + "W' target=_blank" +
				(field[3] ? " class=r" : "") + ">" + escapeText(items[field[1]][0]) + "</a>x" + field[2]);
		}
		return links.join(separator).replace(/,또는,/g, " 또는 ");
	}

	function totals(recipes, items) {
		var counts = {}, notes = [];
		for (var i = 0; i < recipes.length; i++) {
			var recipe = recipes[i];
			if (!recipe || recipe === "없음") continue;
			var fields = recipe.split(" ").map(function (part) { return material(part, items); });
			if (fields.indexOf(null) >= 0) {
				// An "or" choice cannot be charged as two mandatory sets.
				notes.push(html(recipe, items, ","));
				continue;
			}
			for (var j = 0; j < fields.length; j++) {
				var id = fields[j][1];
				counts[id] = (counts[id] || 0) + Number(fields[j][2]);
			}
		}
		var keys = Object.keys(counts).sort(function (a, b) {
			var first = items[a][5] + a, second = items[b][5] + b;
			return first < second ? -1 : first > second ? 1 : 0;
		});
		return {
			notes: notes.length ? notes.join("<br>") + "<br>" : "",
			recipe: keys.map(function (key) { return key + counts[key]; }).join(" ")
		};
	}

	return { html: html, totals: totals };
})();
