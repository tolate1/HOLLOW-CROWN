using Godot;
using System;
using System.Collections.Generic;

namespace HollowCrown.Client
{
    // World footprints and collision geometry are owned by the kernel, never by art.
    public sealed class DistrictArt
    {
        readonly Dictionary<string,Texture2D> textures=new();
        public const string Revision="district-art-01";
        static readonly string[] Names={"grass","road","plot","farm","house","inn","guild","market","forge","hall","church","castle","utility"};
        public DistrictArt()
        {
            foreach(var name in Names)
            {
                var texture=GD.Load<Texture2D>("res://Art/District/"+name+".svg");
                if(texture==null)throw new InvalidOperationException("District art missing: "+name);
                textures.Add(name,texture);
            }
        }
        public int Count=>textures.Count;
        public static string Family(BuildingFrame b)
        {
            if(b.Stage==0||b.Type=="plot")return "plot";
            return b.Type switch
            {
                "farm"=>"farm","house"=>"house","inn"=>"inn","guild" or "library" or "academy"=>"guild",
                "market" or "bakery"=>"market","forge"=>"forge","hall" or "elder"=>"hall",
                "church"=>"church","castle"=>"castle","court" or "jail" or "mint" or "treasury" or "credit" or "warehouse" or "sanitation"=>"utility",
                _=>"house"
            };
        }
        public void DrawBuilding(CanvasItem canvas,BuildingFrame building,Rect2 target)
        {
            canvas.DrawTextureRect(textures[Family(building)],target,false);
        }
        void Tile(CanvasItem canvas,string key,Rect2 area,float zoom)
        {
            var t=textures[key];float cell=32*zoom;
            for(float y=0;y<area.Size.Y;y+=cell)
            for(float x=0;x<area.Size.X;x+=cell)
            {
                float w=Math.Min(cell,area.Size.X-x),h=Math.Min(cell,area.Size.Y-y);
                canvas.DrawTextureRectRegion(t,new Rect2(area.Position+new Vector2(x,y),new Vector2(w,h)),new Rect2(0,0,w/zoom,h/zoom));
            }
        }
        public void DrawSurface(CanvasItem canvas,Rect2 area,float zoom,float width,float height)
        {
            Tile(canvas,"grass",area,zoom);
            Rect2 R(float x,float y,float w,float h)=>new(area.Position+new Vector2(x,y)*zoom,new Vector2(w,h)*zoom);
            for(int y=64;y<height;y+=70)
            {
                canvas.DrawRect(R(0,y-8,width,16),new Color("635b46"));
                Tile(canvas,"road",R(0,y-6,width,12),zoom);
            }
            for(int x=6;x<width;x+=78)
            {
                canvas.DrawRect(R(x-6,0,12,height),new Color("635b46"));
                Tile(canvas,"road",R(x-4,0,8,height),zoom);
            }
        }
    }
}
