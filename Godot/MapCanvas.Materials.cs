using Godot;
using System;
using HollowCrown.Client;

// Detail stays on the authoritative building lot; overhangs are visual only.
public partial class MapCanvas
{
    void DrawResidence(BuildingFrame b)
    {
        float x=b.Position.X,y=b.Position.Y,w=b.Width,h=b.Height,c=b.Entrance.X,baseY=y+h-2;
        float rise=BuildingRise(b),top=y-rise;
        bool rural=district.SettlementType=="деревня",tall=b.Level>=2,lit=district.Phase>=2;
        int variant=Grain((int)x,(int)y,65)%3;
        float e=y+h*(tall?.29f:.49f);
        string roof=variant==0?"916345":variant==1?"726c50":"596761",dark=variant==0?"604331":variant==1?"4f4d38":"3c4c45",light=variant==0?"b89269":variant==1?"aaa075":"83958a";
        float wallH=baseY-e;
        Tile(x+2,e,w-4,wallH,"bba381");Tile(x+w-6,e,4,wallH,"8a7559");
        if(tall)MaterialStone(x+2,baseY-14,w-4,14,"a29a83","777a6d","c1b79f");
        else Tile(x+2,baseY-4,w-4,4,"81715a");
        float frameBottom=tall?baseY-14:baseY-4;
        for(float xx=x+3;xx<x+w-3;xx+=10){Tile(xx,e,1.5f,frameBottom-e,"65503b");Tile(xx+.3f,e,.5f,frameBottom-e,"a58a61");}
        Tile(x+2,e+1,w-4,1.5f,"64513e");
        if(tall){Tile(x+2,e+12,w-4,1.5f,"6e5540");Window(x+7,e+3,false,lit);Window(x+w-13,e+3,false,lit);}
        if(!tall||baseY-e>26){Window(x+7,baseY-13,tall,lit);Window(x+w-13,baseY-13,tall,lit);}
        MaterialRoof(x,top,w,e-top,roof,dark,light);
        if(variant==1&&!rural)
        {
            float mid=x+w*.36f;Shape("b4a07d",new Vector2(mid-8,e),new Vector2(mid,top+2),new Vector2(mid+8,e));
            Stroke(mid-8,e,mid,top+2,"66503d",1.3f);Stroke(mid,top+2,mid+8,e,"66503d",1.3f);
            Window(mid-2,e-9,false,lit);
        }
        else {float ch=x+w-12;MaterialStone(ch,top+1,5,11,"96907b","67695c","b6ae97");Tile(ch-1,top,7,2,"c0b49a");}
        Tile(c-6,baseY-14,12,14,"72644d");PlankDoor(c,baseY,8,12);Tile(c-7,baseY,14,2,"b8ad91");
        // A shared entry is deliberate: this dwelling belongs to the modeled families, not the player.
    }
    void MaterialRoof(float x,float y,float w,float h,string face,string shade,string edge)
    {
        if(w<12||h<5)return;
        float inset=Math.Min(10,w*.19f),ridge=w*.60f;
        Shape(face,new Vector2(x,y+h),new Vector2(x+inset,y),new Vector2(x+w-inset,y),new Vector2(x+w,y+h));
        Shape(shade,new Vector2(x+ridge,y),new Vector2(x+w-inset,y),new Vector2(x+w,y+h),new Vector2(x+w*.74f,y+h));
        for(float yy=1;yy<h-1;yy+=2.6f)
        {
            float t=yy/h,left=x+inset*(1-t),right=x+w-inset*(1-t),split=x+Mathf.Lerp(ridge,w*.74f,t);
            Stroke(left, y+yy,right,y+yy,shade,.45f);
            float step=4.5f+t*1.1f;
            for(float xx=left+1+((int)(yy/2.6f)%2)*step*.5f;xx+step<right-.5f;xx+=step)
            {
                int n=Grain((int)(xx*2),(int)((y+yy)*2),84);
                bool sun=xx+step<split;
                Tile(xx,y+yy+.5f,step-.7f,.5f,sun?(n%5==0?edge:face):shade);
                Tile(xx,y+yy+.7f,.45f,1.6f,shade);
                if(sun&&n%3==0)Tile(xx+.5f,y+yy+1,Math.Max(.5f,step-1.6f),.65f,edge);
            }
        }
        Tile(x+inset,y,w-2*inset,1.2f,edge);Tile(x+1,y+h-1,w-2,1.5f,shade);
        Stroke(x+ridge,y,x+w*.74f,y+h-1,face,1);
    }
    void MaterialStone(float x,float y,float w,float h,string face,string shade,string edge)
    {
        if(w<=2||h<=2)return;
        Tile(x,y,w,h,face);
        for(int row=0;row*3.8f<h-1;row++)
        {
            float yy=y+row*3.8f,cursor=x+1-((row%2)*3);
            while(cursor<x+w-1)
            {
                int n=Grain((int)(cursor*3),(int)(yy*3),55);
                float next=cursor+5+n%5,left=Math.Max(x+1,cursor),right=Math.Min(x+w-1,next-.4f);
                if(right>left)
                {
                    if(n%7==0)Tile(left,yy,right-left,Math.Min(3.2f,y+h-yy),"969583");
                    Tile(left,yy,right-left,.5f,edge);
                    if(next<x+w-1)Tile(next-.5f,yy,.5f,Math.Min(3.7f,y+h-yy),shade);
                }
                cursor=next;
            }
            Tile(x+1,yy+3.3f,w-2,.5f,shade);
        }
        Tile(x+w-3,y,3,h,shade);Tile(x,y,1,h,edge);
    }
    void PlankDoor(float c,float baseY,float w,float h)
    {
        float x=c-w/2,y=baseY-h;
        Tile(x-1,y-1,w+2,h+1,"413b30");Tile(x,y,w,h,"795b3e");
        for(float k=1;k<w;k+=2){Tile(x+k,y+.5f,.5f,h-1,"4e4031");Tile(x+k+.5f,y+.5f,.45f,h-1,"9c7951");}
        Tile(x,y+3,w,1.1f,"4e4b3b");Tile(x,baseY-3,w,1.1f,"4e4b3b");
        Tile(c+w*.26f,y+h*.54f,1.1f,1.1f,"c6aa69");
    }
    void DrawMarket(BuildingFrame b)
    {
        float x=b.Position.X,y=b.Position.Y,w=b.Width,h=b.Height;
        Tile(x+1,y+1,w-2,h-2,"88795d");
        for(float yy=y+3;yy<y+h-2;yy+=3)for(float xx=x+2;xx<x+w-3;xx+=4){int n=Grain((int)xx,(int)yy,13);Tile(xx,yy,2.7f,1.5f,n%4==0?"a59777":"796e55");}
        float sw=(w-9)/2;
        for(int stall=0;stall<2;stall++)
        {
            float xx=x+3+stall*(sw+3),yy=y+3+(stall%2)*3,front=yy+h*.53f;
            Tile(xx+1,front-3,sw,h*.25f,"5c513b");Tile(xx+2,front,sw-4,4,"98764d");Tile(xx+2,front,sw-4,1,"c4a471");
            for(int i=0;i<3;i++){float k=xx+3+i*(sw-6)/3;Tile(k,front+.7f,3,2,i%2==0?"b29c65":"858d52");Tile(k+.5f,front+1,1.4f,1,"d5be84");}
            Tile(xx+1,yy+5,1.5f,front-yy+1,"5c4632");Tile(xx+sw-2,yy+5,1.5f,front-yy+1,"594331");
            float bottom=yy+h*.33f;
            for(int i=0;i<6;i++)
            {
                float l=xx+i*sw/6,r=xx+(i+1)*sw/6;
                string tint=(i+stall)%2==0?"c0ab7c":"94674b",dark=(i+stall)%2==0?"8d7b58":"6f4838";
                Shape(tint,new Vector2(l+1,yy),new Vector2(r+1,yy),new Vector2(r,bottom),new Vector2(l,bottom));
                Tile(l,bottom,sw/6,2,dark);
            }
            Tile(xx,bottom-1,sw,1,"735c41");
            Tile(xx+2,front+4,3,3,"80613e");Tile(xx+sw-5,front+4,3,3,"80613e");
        }
        Tile(b.Entrance.X-4,y+h-7,8,6,"9b8b6b");
    }
    void Barrel(float x,float y,float w,float h)
    {
        Tile(x+1,y,w-2,h,"745439");Tile(x,y+1,w,h-2,"8a6847");Tile(x+1,y,w-2,1,"b29766");
        for(float k=1;k<w-1;k+=2)Tile(x+k,y+1,.5f,h-2,"523e2f");
        Tile(x,y+2,w,1,"4f5144");Tile(x,y+h-3,w,1,"4f5144");
    }
    void DrawServiceYard(BuildingFrame b)
    {
        float x=b.Position.X,y=b.Position.Y,w=b.Width,h=b.Height,sw=w*.54f;
        Tile(x+1,y+1,w-2,h-2,"75674d");
        MaterialStone(x+2,y+h*.23f,sw,h*.45f,"a49b82","797462","c2b69a");
        MaterialRoof(x+1,y+1,sw+2,h*.30f,"726747","4c4a36","a2966a");
        PlankDoor(x+sw*.5f,y+h*.68f,8,12);
        float px=x+w*.68f,py=y+5;
        Barrel(px,py,6,8);Barrel(px+7,py+4,6,8);
        // Stone-lined utility basin on existing service-yard footprint.
        Tile(px-2,py+15,13,9,"a39a83");Tile(px,py+17,9,5,"545d4b");Tile(px+1,py+18,7,3,"6e8270");Tile(px-2,py+15,13,1,"c1bba4");
        for(float yy=y+h*.74f;yy<y+h-2;yy+=2)Tile(x+3,yy,w-6,.5f,"918166");
        Tile(b.Entrance.X-5,y+h-8,10,7,"a19474");
    }
}
