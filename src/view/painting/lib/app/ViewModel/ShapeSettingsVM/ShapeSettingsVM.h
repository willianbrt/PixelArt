
#ifndef SHAPESETTINGSVM_H
#define SHAPESETTINGSVM_H

#include <emscripten/val.h>
#include "../../AppContext/AppContext.h"
#include "../../../objects/ToolManager/ToolManager.h"

class ShapeSettingsVM {
private:
    ToolManager* _toolManager;
    ToolSettings* _toolSettings;

public:
    ShapeSettingsVM();
    ~ShapeSettingsVM();

    void setFillMode(bool enable);
    bool getFillMode();

};

#endif