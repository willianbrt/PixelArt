#include "./SquareStrategy.h"

SquareStrategy::~SquareStrategy(){}

SquareStrategy::SquareStrategy(ShapeContext* shapeContext, SquareContext* squareContext,  DrawingContext* drawingContext) :
_shapeContext(shapeContext),
_squareContext(squareContext),
_drawingContext(drawingContext),
DrawTool(drawingContext)
{
}
void SquareStrategy::onPressed(int x, int y, const ToolRuntimeContext& toolRuntimeContext){
    _toolRuntimeContext = toolRuntimeContext;
    _cursorContext.enable = false;
    _initialized = true;
    _toolRuntimeContext.drawingSession->begin(_toolRuntimeContext.layer);

    _pivot = _toolRuntimeContext.canvasSettings->cursorToCanvas(x, y);
    _to = _pivot;
}
void SquareStrategy::onTracking(int x, int y){
    Point to = _toolRuntimeContext.canvasSettings->cursorToCanvas(x, y);
    if (to == _to) return;
    _to = to;

    draw();
}
void SquareStrategy::onRelease(){ done(); }

void SquareStrategy::draw(){
    _toolRuntimeContext.drawingSession->clear();

    const Point center = {
        (_pivot.x + _to.x) >> 1,
        (_pivot.y + _to.y) >> 1
    };
    
    int thinkeness = _drawingContext->shape->getSize();
    const Point diameter = { 
        std::max(std::abs(_to.x - _pivot.x), thinkeness-1), 
        std::max(std::abs(_to.y - _pivot.y), thinkeness-1)
    };
    
    SquareRasterize square(diameter, center);
    square.filled(_shapeContext->isFilled);
    square.thinkenss(thinkeness);
    square.draw(*this);
}
void SquareStrategy::plot(const int& x, const int& y){
    fill(x, y, _toolRuntimeContext);
}

bool SquareStrategy::isInitialized(){
    return _initialized;
}
void SquareStrategy::done() {
    _toolRuntimeContext.drawingSession->commit();
    _initialized = false;
    _cursorContext.enable = true;
}
void SquareStrategy::abort(){
    _toolRuntimeContext.drawingSession->clear();
    _initialized = false;
    _cursorContext.enable = true;
}
CursorContext* SquareStrategy::getCursorContext(){
    return &_cursorContext;
}
