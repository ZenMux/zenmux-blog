---
title: "How to Check AI-Generated CSV for Shifted Columns"
slug: check-ai-generated-csv-for-shifted-columns
description: "Use a product name with a comma and an ID with leading zeros to catch two common import errors before processing a full catalog."
category: Tutorials
---

## Try a row with a comma

Before asking a model to convert a full catalog to CSV, give it one item. The ID is `0072`, the product name is `Mug, blue`, and the quantity is `4`. Ask for a header and one data row with three columns in that order.

A valid result looks like this.

```csv
id,name,quantity
0072,"Mug, blue",4
```

The quotes keep the comma inside the product name. If the model leaves them out, a CSV reader will split the row into four fields and shift the quantity into the wrong column.

## Check the imported values

Import the file with the ID column set to text. Confirm that the first cell still reads `0072`, the second contains the full name, and the third contains `4`.

If the ID appears as `72`, open the original CSV in a text editor. Seeing `0072` there tells you the spreadsheet converted the value during import. Adjust the column type and import the original file again.
