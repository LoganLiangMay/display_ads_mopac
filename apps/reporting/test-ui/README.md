# Dispatcher API Test UI

A Jupyter Notebook for testing GAQL queries against the Dispatcher API.

## Setup

1. **Activate the virtual environment:**
   ```bash
   source venv/bin/activate
   ```
   
   (The virtual environment is already set up in the project root with all dependencies installed)

2. **Launch Jupyter:**
   ```bash
   jupyter notebook
   ```
   
   Or use JupyterLab (more modern interface):
   ```bash
   jupyter lab
   ```

3. **Open the notebook:**
   - Navigate to `test-ui/dispatcher-test.ipynb`
   - Click to open

## Usage

1. **Configure** (first cell):
   - Set `DISPATCHER_URL` if different
   - Set `CUSTOMER_ID` to your Google Ads customer ID

2. **Enter Query** (second cell):
   - Modify the `GAQL_QUERY` variable with your GAQL query
   - Or use one of the example queries at the bottom

3. **Execute** (third cell):
   - Run the cell to call the Dispatcher API
   - See status and summary

4. **View Results**:
   - Raw JSON response (fourth cell)
   - Formatted table with pandas (fifth cell)

## Features

- ✅ Visual query input/output
- ✅ Formatted table view with pandas
- ✅ Summary statistics
- ✅ Pagination support
- ✅ Example queries included
- ✅ Error handling

## Example Queries

The notebook includes several example queries:
- Campaign performance (last 7/30 days)
- Ad group performance
- Keyword performance

## Notes

- Customer ID should be without dashes: `5533110357` not `553-311-0357`
- Results are limited to 100 rows per page (use `nextPageToken` for more)
- CTR is calculated automatically if not in response
- Cost is converted from micros to USD for readability

