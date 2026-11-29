#include "ShapeSettingsVM.h"


ShapeSettingsVM::ShapeSettingsVM(){
   _toolManager = AppContext::instance().getToolManager();
   _toolSettings = AppContext::instance().getToolSettings();
}
ShapeSettingsVM::~ShapeSettingsVM(){
}

void ShapeSettingsVM::setFillMode(bool enable){ _toolSettings->shapeContext.isFilled = enable; }
bool ShapeSettingsVM::getFillMode(){ return _toolSettings->shapeContext.isFilled; }


#include <emscripten/bind.h>

using namespace emscripten;

EMSCRIPTEN_BINDINGS(pixel_editor_module){
    class_<ShapeSettingsVM>("ShapeSettingsVM")
        .constructor<>()
        .function("setFillMode", &ShapeSettingsVM::setFillMode)
        .function("getFillMode", &ShapeSettingsVM::getFillMode)
        ;
};