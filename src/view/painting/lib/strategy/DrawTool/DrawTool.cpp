#include "DrawTool.h"

DrawTool::DrawTool(DrawingContext* drawingContext) :
_drawingContext(drawingContext)
{}
void DrawTool::shape(const int& x, const int& y, const ToolRuntimeContext& toolRuntimeContext){
    ISurface* shape = _drawingContext->shape->getMask();

    StampRasterize stamp({(float)x + 0.5f, (float)y + 0.5f},
        {shape->getWidth(), shape->getHeight()},
        toolRuntimeContext.drawingAreaSize,
        _drawingContext->shape->getTransformation());

    while(stamp.hasNext()){
        Point it = stamp.next();
        Point src = stamp.getSrcPoint();

        if(src.x < 0 || src.y < 0 || src.x >= shape->getWidth() || src.y >= shape->getHeight()) continue;
        
        Color shapeColor = shape->getPixel(src.x, src.y);
        if(shapeColor.alpha == 0.0f) continue;
        
        if(_drawingContext->patternType == PATTERN_TYPE::DISABLED){
            Color color;


            if(_drawingContext->fillMode == FILL_MODE::PRESERVE_ALPHA){// preserve alpha
                color = _drawingContext->color;
                color.alpha *= shapeColor.alpha;
            } 
            if(_drawingContext->fillMode ==  FILL_MODE::STAMP){ // stamp
                color = _drawingContext->shape->getType() == TYPE_BRUSH_TIP::IMAGE ? shapeColor : _drawingContext->color;
            }
            if(_drawingContext->fillMode == FILL_MODE::FILL){ // stamp
                color = _drawingContext->color;
            }

            color.alpha *= _drawingContext->hardness;
            _latestModifications = toolRuntimeContext.drawingSession->putPixel(it.x, it.y, color, &WriteMode::normal, nullptr, true);
            
        } else {
            fill(it.x, it.y, toolRuntimeContext);
        }
    }
}

void DrawTool::fill(const int& x, const int& y, const ToolRuntimeContext& toolRuntimeContext){
    Color fillColor = _drawingContext->color;

    ISurface* pattern =
        (_drawingContext->pattern && _drawingContext->patternType == PATTERN_TYPE::CUSTOM) ? _drawingContext->pattern->getMask() : 
        _drawingContext->shape->getType() == TYPE_BRUSH_TIP::IMAGE && _drawingContext->patternType == PATTERN_TYPE::BRUSH ? _drawingContext->shape->getMask() :
        nullptr;

    if(pattern != nullptr){
        Point origem;
        if(_drawingContext->alignMode == ALIGN_MODE::LOCAL){
            Point pivot = toolRuntimeContext.canvasSettings->cursorToCanvas(toolRuntimeContext.viewport->pressedCursorX, toolRuntimeContext.viewport->pressedCursorY) ;
            origem = {
                pivot.x - (pattern->getWidth() >> 1),
                pivot.y - (pattern->getHeight() >> 1)
            };
        } else if(_drawingContext->alignMode == ALIGN_MODE::SOURCE){
            origem = { 0, 0 };
        } 
        Point srcPattern = {
            GraphicsEngine::clampedTilePoint((x - origem.x) % pattern->getWidth(), pattern->getWidth()),
            GraphicsEngine::clampedTilePoint((y - origem.y) % pattern->getHeight(), pattern->getHeight())
        };
        
        Color patternColor = pattern->getPixel(srcPattern.x, srcPattern.y);

        if(_drawingContext->fillMode == FILL_MODE::PRESERVE_ALPHA){
            fillColor = _drawingContext->color;
            fillColor.alpha *= patternColor.alpha;
        } else {
            fillColor = patternColor;
        }
    }

    fillColor.alpha *= _drawingContext->hardness;
    _latestModifications =  toolRuntimeContext.drawingSession->putPixel(x, y, fillColor, &WriteMode::mask, nullptr, true);
}