using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;

namespace ResumeSwipingApp.Server.Controllers
{
    [ApiController]
    [Route("api/user")]
    public class UserController(AppDbContext dbContext) : ControllerBase
    {
        private readonly AppDbContext _dbContext = dbContext;


        [HttpPost("login")]
        public async Task<IActionResult> FindUser(CancellationToken cancellationToken)
        {
            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var sub = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            Console.WriteLine("email - " + email);
            Console.WriteLine("sub - " + sub);

            if(sub == null)
            {
                return BadRequest("User hasn't logged in");
            }

            // check for sub already in the database
            var existingAccount = _dbContext.Users.Where(r => r.GoogleSub.Equals(sub)).SingleOrDefault();
            if (existingAccount == null) {
                // create user
                var id = await CreateUser(cancellationToken);
                return id == null ? NotFound() : Ok(id);
            }
            else
            {
                // grab user's id
                return Ok(existingAccount.Id);
            }

            

        }


            [HttpPost("create")]
        public async Task<IActionResult> CreateUser(CancellationToken cancellationToken)
        {
            try
            {
                Console.WriteLine("email - " + User.FindFirst(ClaimTypes.Email)?.Value);
                Console.WriteLine("sub - " + User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
                var entity = new User
                {
                    Id = Guid.NewGuid(),
                    Email = User.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty,
                    GoogleSub = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? string.Empty
                };
                Console.WriteLine("user success");
                _dbContext.Users.Add(entity);
                await _dbContext.SaveChangesAsync();
                Console.WriteLine("added user " + entity);
                return Ok(new { entity.Id });
            }
            catch (Exception ex) { 
            Console.WriteLine("user creation failure - \n" + ex.ToString());
                return BadRequest(ex.ToString());
            }
            
        }
    }
}
