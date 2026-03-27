using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ResumeSwipingApp.Server.Migrations
{
    /// <inheritdoc />
    public partial class RemoveBroadCategory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BroadCategory",
                table: "NocClassifications");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BroadCategory",
                table: "NocClassifications",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");
        }
    }
}
