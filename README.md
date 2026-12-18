# Text Filter PowerBI Visual

By default, searching `York` matches both `York` and `New York`. Existing reports
keep their saved Contains filters. To opt in to regular expressions, turn on
**Filter > Regex string** in the visual's Format pane, then submit a search.
For example, `^New` matches `New York` but not `York`. Changing the setting
doesn't replace an applied filter until you submit a new search.

Regex uses case-sensitive RE2 syntax (no lookaround or backreferences). It
matches text values in the current filter context and applies the matching
values as a list, not a live expression against the model. Submit the search
again to include newly added values. Incomplete data, 30,000 or more values,
non-text columns, and invalid patterns leave the previous filter unchanged
and show a warning. Clear removes the search in either mode.

# Contributing

This project welcomes contributions and suggestions.  Most contributions require you to agree to a
Contributor License Agreement (CLA) declaring that you have the right to, and actually do, grant us
the rights to use your contribution. For details, visit https://cla.microsoft.com.

When you submit a pull request, a CLA-bot will automatically determine whether you need to provide
a CLA and decorate the PR appropriately (e.g., label, comment). Simply follow the instructions
provided by the bot. You will only need to do this once across all repos using our CLA.

This project has adopted the [Microsoft Open Source Code of Conduct](https://opensource.microsoft.com/codeofconduct/).
For more information see the [Code of Conduct FAQ](https://opensource.microsoft.com/codeofconduct/faq/) or
contact [opencode@microsoft.com](mailto:opencode@microsoft.com) with any additional questions or comments.
