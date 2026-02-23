using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Controllers
{
    [ApiController]
    [Route("api/user")]
    public class UserController : Controller
    {
        
        public IActionResult Index()
        {
            return View();
        }
    }
}
