#include "PaneToolbarViewModel.h"


PaneToolbarViewModel::PaneToolbarViewModel(){
   _toolManager = AppContext::instance().getToolManager();
   _toolSettings = AppContext::instance().getToolSettings();

   _toolManager->setToolScroll(new ZoomStrategy());
   _toolManager->setOtherToolPressed(new PanStrategy());
   setPressedTool("brush");
}
PaneToolbarViewModel::~PaneToolbarViewModel(){
}
void PaneToolbarViewModel::setPressedTool(std::string tool){
    _tool = tool;
    if(tool == "brush"){
        _toolManager->setRightToolPressed(new BrushStrategy(&_toolSettings->drawingContext));
        return;
    }
    if(tool == "select"){
        _toolManager->setRightToolPressed(new SelectStrategy(AppContext::instance().getEditorManager()->getActiveEditor()->getSelectContext()));
        return;
    }
    if(tool == "line"){
        _toolManager->setRightToolPressed(new LineStrategy(&_toolSettings->lineContext, &_toolSettings->drawingContext));
        return;
    }
    if(tool == "eraser"){
        _toolManager->setRightToolPressed(new EraserStrategy(&_toolSettings->eraserContext, &_toolSettings->drawingContext));
        return;
    }
    if(tool == "bucket"){
        _toolManager->setRightToolPressed(new BucketStrategy(&_toolSettings->bucketContext, &_toolSettings->drawingContext));
        return;
    }
    if(tool == "circle"){
        _toolManager->setRightToolPressed(new CircleStrategy(&_toolSettings->shapeContext, &_toolSettings->circleContext, &_toolSettings->drawingContext));
        return;
    }
    if(tool == "square"){
        _toolManager->setRightToolPressed(new SquareStrategy(&_toolSettings->shapeContext, &_toolSettings->squareContext, &_toolSettings->drawingContext));
        return;
    }
}

std::string PaneToolbarViewModel::getTool(){
    return _tool;
}
#include <emscripten/bind.h>

using namespace emscripten;

EMSCRIPTEN_BINDINGS(pixel_editor_module){
    class_<PaneToolbarViewModel>("PaneToolbarViewModel")
        .constructor<>()
        .function("setPressedTool", &PaneToolbarViewModel::setPressedTool)
        .function("getTool", &PaneToolbarViewModel::getTool)
        ;
};