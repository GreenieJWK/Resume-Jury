using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ResumeSwipingApp.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddedNocClassification : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "NocId",
                table: "Resumes",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "NocClassifications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Code = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Definition = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    Level = table.Column<int>(type: "int", nullable: false),
                    HierarchicalStructure = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    BroadCategory = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NocClassifications", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Resumes_NocId",
                table: "Resumes",
                column: "NocId");

            migrationBuilder.CreateIndex(
                name: "IX_NocClassifications_Code",
                table: "NocClassifications",
                column: "Code",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Resumes_NocClassifications_NocId",
                table: "Resumes",
                column: "NocId",
                principalTable: "NocClassifications",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Resumes_NocClassifications_NocId",
                table: "Resumes");

            migrationBuilder.DropTable(
                name: "NocClassifications");

            migrationBuilder.DropIndex(
                name: "IX_Resumes_NocId",
                table: "Resumes");

            migrationBuilder.DropColumn(
                name: "NocId",
                table: "Resumes");
        }
    }
}
