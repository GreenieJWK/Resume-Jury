using System.Text;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Data
{
    public static class NocCsvImporter
    {
        private const string NocCsvDataFilePath = "Data/noc_2021_version_1.0_-_classification_structure.csv";

        /// <summary>
        /// Imports NOC classification data from a CSV file into the database if it has not already been imported.
        /// </summary>
        /// <remarks>If the NOC classifications table already contains data, the import operation is
        /// skipped. The method reads the CSV file from the application's base directory and adds all valid records to
        /// the database in a single batch.</remarks>
        /// <param name="db">The database context used to access and update the NOC classifications table.</param>
        /// <param name="cancellationToken">A cancellation token that can be used to cancel the import operation.</param>
        /// <returns>A task that represents the asynchronous import operation.</returns>
        /// <exception cref="FileNotFoundException">Thrown if the NOC CSV data file cannot be found at the expected path.</exception>
        public static async Task ImportAsync(AppDbContext db, CancellationToken cancellationToken = default)
        {
            // Check if data already imported
            if (await db.NocClassifications.AnyAsync(cancellationToken))
                return;

            var csvPath = Path.Combine(AppContext.BaseDirectory, NocCsvDataFilePath);

            if (!File.Exists(csvPath))
                throw new FileNotFoundException($"NOC CSV file not found at {csvPath}");

            var csvContent = await File.ReadAllTextAsync(csvPath, cancellationToken);
            var rows = ParseCsv(csvContent);

            var nocRecords = new List<NocClassification>();

            foreach (var fields in rows.Skip(1)) // Skip header
            {
                if (fields.Length < 5)
                    continue;

                var levelText = fields[0].Trim();
                if (!int.TryParse(levelText, out var level))
                    continue;

                nocRecords.Add(new NocClassification
                {
                    Level = level,
                    HierarchicalStructure = fields[1].Trim(),
                    Code = fields[2].Trim(),
                    Title = fields[3].Trim(),
                    Definition = (fields.Length == 5
                        ? fields[4]
                        : string.Join(",", fields.Skip(4))).Trim()
                });
            }

            db.NocClassifications.AddRange(nocRecords);
            await db.SaveChangesAsync(cancellationToken);
        }

        /// <summary>
        /// Parses the specified CSV content into a list of rows, where each row is represented as an array of fields.
        /// </summary>
        /// <remarks>Fields containing commas, line breaks, or double quotes must be enclosed in double
        /// quotes. Double quotes within a field are represented by two consecutive double quotes. The method supports
        /// both CRLF and LF line endings.</remarks>
        /// <param name="csvContent">The CSV-formatted string to parse. Fields may be quoted and may contain escaped quotes. Rows are separated
        /// by line breaks.</param>
        /// <returns>A list of string arrays, each representing a row of fields parsed from the CSV content. Empty lines are
        /// ignored.</returns>
        private static List<string[]> ParseCsv(string csvContent)
        {
            var rows = new List<string[]>();
            var currentRow = new List<string>();
            var currentField = new StringBuilder();

            var inQuotes = false;

            for (var i = 0; i < csvContent.Length; i++)
            {
                var c = csvContent[i];

                if (c == '"')
                {
                    // Escaped quote inside quoted field: ""
                    if (inQuotes && i + 1 < csvContent.Length && csvContent[i + 1] == '"')
                    {
                        currentField.Append('"');
                        i++;
                    }
                    else
                    {
                        inQuotes = !inQuotes;
                    }

                    continue;
                }

                if (c == ',' && !inQuotes)
                {
                    currentRow.Add(currentField.ToString());
                    currentField.Clear();
                    continue;
                }

                if ((c == '\r' || c == '\n') && !inQuotes)
                {
                    // Handle CRLF
                    if (c == '\r' && i + 1 < csvContent.Length && csvContent[i + 1] == '\n')
                        i++;

                    currentRow.Add(currentField.ToString());
                    currentField.Clear();

                    // Skip fully empty lines
                    if (!(currentRow.Count == 1 && string.IsNullOrWhiteSpace(currentRow[0])))
                        rows.Add([.. currentRow]);

                    currentRow.Clear();
                    continue;
                }

                currentField.Append(c);
            }

            // Final row (if file doesn't end with newline)
            if (currentField.Length > 0 || currentRow.Count > 0)
            {
                currentRow.Add(currentField.ToString());
                if (!(currentRow.Count == 1 && string.IsNullOrWhiteSpace(currentRow[0])))
                    rows.Add([.. currentRow]);
            }

            return rows;
        }
    }
}
